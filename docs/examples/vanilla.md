# Vanilla JS Example

Record and replay form interactions in a plain HTML page.

```html
<script type="module">
  import { Recorder, Replayer } from "kazu-fira";

  const recorder = new Recorder();
  recorder.start();

  document.getElementById("stop")?.addEventListener("click", () => {
    const script = recorder.stop();
    const replayer = new Replayer({ script });
    replayer.play();
  });
</script>
```

**Directory:** [`examples/vanilla/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/vanilla)

```bash
cd examples/vanilla
bun run dev
```
