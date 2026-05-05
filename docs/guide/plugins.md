# Plugin System

## Overview

Plugins extend Kazu-Fira with custom behavior during recording and replaying. They hook into lifecycle events.

## Writing a Plugin

```ts
import type { KazuFiraPlugin, KazuFiraHooks } from "kazu-fira";

const loggerPlugin: KazuFiraPlugin = {
  name: "logger",
  install(hooks: KazuFiraHooks) {
    hooks.beforeRecord = () => console.log("Recording started");
    hooks.afterRecord = (script) => {
      console.log(`Recorded ${script.steps.length} steps`);
    };
    hooks.onError = (error) => console.error("Error:", error);
  },
};
```

## Using Plugins

```ts
import { Recorder, applyPlugins } from "kazu-fira";

const hooks = applyPlugins([loggerPlugin]);
const recorder = new Recorder({}, hooks);
recorder.start();
```

## Available Hooks

| Hook | Arguments | Called |
|------|-----------|--------|
| `beforeRecord` | — | Before recording starts |
| `afterRecord` | `FormScript` | After recording stops |
| `beforePlay` | `FormScript` | Before replay starts |
| `afterPlay` | `ReplayPerformanceResult` | After replay completes |
| `beforeStep` | `FormScriptStep`, `index` | Before each step |
| `afterStep` | `FormScriptStep`, `index`, `success` | After each step |
| `onError` | `Error` | On any error |

## Built-in Plugin Patterns

- **Logging** — Track record/replay lifecycle
- **Metrics** — Collect step timing, success rates
- **Sanitization** — Mask sensitive values during recording
- **Validation** — Assert script format before replay
