# Replayer API Reference

## Replayer

Replays a recorded FormScript step by step in the browser.

See the full [Replayer class documentation](./typedoc/index/classes/Replayer.md) for detailed API.

## DataDrivenReplayer

Replays a recorded script across multiple data rows.

See [DataDrivenReplayer class](./typedoc/index/classes/DataDrivenReplayer.md).

## ReplayOptions

Configuration for the Replayer instance.

See [ReplayOptions interface](./typedoc/index/interfaces/ReplayOptions.md).

## ReplayerState

Current state of the Replayer lifecycle.

See [ReplayerState interface](./typedoc/index/interfaces/RecorderState.md).

## Usage Examples

### Basic Replay

```ts
import { Replayer } from "kazu-fira";

const replayer = new Replayer({ script });
await replayer.play();
```

### Event Listeners

```ts
const replayer = new Replayer({ script });

replayer.on("step:before", ({ step, index, startTime }) => {
  console.log(`Step ${index}: ${step.type}`);
});

replayer.on("step:after", ({ step, index, durationMs, success }) => {
  console.log(`Step ${index}: ${success ? "OK" : "FAIL"} (${durationMs}ms)`);
});

await replayer.play();
```

### Data-Driven Replay

```ts
import { DataDrivenReplayer, csvParse } from "kazu-fira";

const dr = new DataDrivenReplayer({
  script,
  data: csvParse(csvData),
  delay: 200,
});

const results = await dr.run();
console.log(`${results.passed}/${results.totalRuns} passed`);
```
