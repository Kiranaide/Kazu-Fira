# Vue Example

Record and replay form interactions in a Vue 3 application.

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Recorder, Replayer } from "kazu-fira";

const recorder = ref<Recorder>();
const recording = ref(false);

function startRecording() {
  recorder.value = new Recorder();
  recorder.value.start();
  recording.value = true;
}

function stopAndReplay() {
  if (!recorder.value) return;
  const script = recorder.value.stop();
  recording.value = false;
  new Replayer({ script }).play();
}
</script>
```

**Directory:** [`examples/vue/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/vue)

```bash
cd examples/vue
bun run dev
```
