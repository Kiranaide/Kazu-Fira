import { type FormScript, Recorder, Replayer } from "kazu-fira";
import { useRef, useState } from "react";

export default function App() {
  const [recording, setRecording] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const recorderRef = useRef<Recorder | null>(null);
  const scriptRef = useRef<FormScript | null>(null);

  function toggleRecording() {
    if (recording) {
      scriptRef.current = recorderRef.current?.stop().steps as unknown as FormScript;
      recorderRef.current = null;
      setRecording(false);
    } else {
      recorderRef.current = new Recorder();
      recorderRef.current.start();
      setRecording(true);
    }
  }

  async function replay() {
    if (!scriptRef.current) return;
    setReplaying(true);
    const replayer = new Replayer({ script: scriptRef.current, highlight: true });
    await replayer.play();
    setReplaying(false);
  }

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Kazu-Fira — React Example</h1>
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button type="button" onClick={toggleRecording}>
          {recording ? "Stop Recording" : "Start Recording"}
        </button>
        <button type="button" onClick={replay} disabled={!scriptRef.current || replaying}>
          {replaying ? "Replaying..." : "Replay"}
        </button>
        <span style={{ color: recording ? "red" : "gray", fontStyle: "italic" }}>
          {recording
            ? "Recording..."
            : scriptRef.current
              ? `${scriptRef.current.steps.length} steps`
              : "Ready"}
        </span>
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        <label
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontWeight: 500 }}
        >
          Name <input type="text" name="name" placeholder="Enter your name" />
        </label>
        <label
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontWeight: 500 }}
        >
          Email <input type="email" name="email" placeholder="email@example.com" />
        </label>
        <label
          style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontWeight: 500 }}
        >
          Role{" "}
          <select name="role">
            <option>Developer</option>
            <option>QA</option>
            <option>Designer</option>
          </select>
        </label>
        <label style={{ display: "flex", gap: "0.5rem", fontWeight: 500 }}>
          <input type="checkbox" name="agree" /> I agree
        </label>
        <button type="submit">Submit</button>
      </form>
    </div>
  );
}
