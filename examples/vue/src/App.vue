<script setup lang="ts">
import { ref } from "vue";
import { Recorder, Replayer, type FormScript } from "kazu-fira";

const recording = ref(false);
const replaying = ref(false);
const steps = ref(0);
let recorder: Recorder | null = null;
let script: FormScript | null = null;

function toggleRecording() {
  if (recording.value) {
    const recorded = recorder!.stop().steps as unknown as FormScript;
    script = recorded;
    steps.value = recorded.steps.length;
    recorder = null;
    recording.value = false;
  } else {
    recorder = new Recorder();
    recorder.start();
    recording.value = true;
  }
}

async function replay() {
  if (!script) return;
  replaying.value = true;
  const replayer = new Replayer({ script, highlight: true });
  await replayer.play();
  replaying.value = false;
}
</script>

<template>
  <div style="max-width: 600px; margin: 2rem auto; padding: 0 1rem">
    <h1>Kazu-Fira — Vue Example</h1>
    <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem">
      <button @click="toggleRecording">
        {{ recording ? "Stop Recording" : "Start Recording" }}
      </button>
      <button @click="replay" :disabled="!script || replaying">
        {{ replaying ? "Replaying..." : "Replay" }}
      </button>
      <span :style="{ color: recording ? 'red' : 'gray', fontStyle: 'italic' }">
        {{ recording ? "Recording..." : script ? `${steps} steps` : "Ready" }}
      </span>
    </div>
    <form @submit.prevent style="display: flex; flex-direction: column; gap: 1rem">
      <label style="display: flex; flex-direction: column; gap: 0.25rem; font-weight: 500">
        Name <input type="text" name="name" placeholder="Enter your name" />
      </label>
      <label style="display: flex; flex-direction: column; gap: 0.25rem; font-weight: 500">
        Email <input type="email" name="email" placeholder="email@example.com" />
      </label>
      <label style="display: flex; flex-direction: column; gap: 0.25rem; font-weight: 500">
        Role <select name="role"><option>Developer</option><option>QA</option><option>Designer</option></select>
      </label>
      <label style="display: flex; gap: 0.5rem; font-weight: 500">
        <input type="checkbox" name="agree" /> I agree
      </label>
      <button type="submit">Submit</button>
    </form>
  </div>
</template>
