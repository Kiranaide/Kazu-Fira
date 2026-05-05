# Recorder API Reference

## Recorder

Records user interactions with form elements in the browser.

See the full [Recorder class documentation](./typedoc/index/classes/Recorder.md) for detailed API.

## RecorderOptions

Configuration for the Recorder instance.

See [RecorderOptions interface](./typedoc/index/interfaces/RecorderOptions.md).

## RecorderState

Current recording status snapshot.

See [RecorderState interface](./typedoc/index/interfaces/RecorderState.md).

## Usage Examples

### Basic Recording

```ts
import { Recorder } from "kazu-fira";

const recorder = new Recorder();
recorder.start();
// ... user interacts with form ...
const script = recorder.stop();
```

### With Options

```ts
const recorder = new Recorder({
  root: document.getElementById("my-form")!,
  ignore: [".no-track"],
  captureDelay: false,
});
recorder.start();
```

### With Plugins

```ts
import { applyPlugins } from "kazu-fira";

const hooks = applyPlugins([myPlugin]);
const recorder = new Recorder({}, hooks);
recorder.start();
```
