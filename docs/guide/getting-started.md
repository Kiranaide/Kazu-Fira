# Getting Started

## Install

```bash
bun add kazu-fira
# or
npm install kazu-fira
# or
yarn add kazu-fira
```

## Quick Start (Browser)

Record a form interaction and replay it:

```ts
import { Recorder, Replayer } from "kazu-fira";

// Record
const recorder = new Recorder();
recorder.start();

// User fills out the form...
// Call recorder.stop() when done

const script = recorder.stop();

// Replay
const replayer = new Replayer(script);
await replayer.play();
```

## Quick Start (Node.js)

Import and replay a saved script:

```ts
import { Replayer } from "kazu-fira";
import script from "./saved-form.json";

const replayer = new Replayer(script);
await replayer.play();
```

## What's Next?

- [Core Concepts](/guide/concepts) — Understand the architecture
- [Data-Driven Testing](/guide/data-driven) — Replay with multiple data sets
- [Plugin System](/guide/plugins) — Extend with custom hooks
