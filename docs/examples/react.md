# React Example

Record and replay form interactions in a React 19 application.

```tsx
import { useState } from "react";
import { Recorder, Replayer } from "kazu-fira";

function App() {
  const [recorder] = useState(() => new Recorder());

  return (
    <div>
      <button onClick={() => recorder.start()}>Start Recording</button>
      <button onClick={() => {
        const script = recorder.stop();
        new Replayer({ script }).play();
      }}>Replay</button>
    </div>
  );
}
```

**Directory:** [`examples/react/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/react)

```bash
cd examples/react
bun run dev
```
