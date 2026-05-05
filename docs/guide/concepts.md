# Core Concepts

## Script Format

A **FormScript** is the core data structure. It contains metadata and an ordered array of steps:

```ts
interface FormScript {
  version: 2;
  metadata: {
    title?: string;
    url?: string;
    recordedAt: string;
    selectors?: string[];
  };
  steps: FormScriptStep[];
}
```

Each step represents a single interaction:

```ts
interface FormScriptStep {
  type: "input" | "click" | "select" | "keyboard" | "assertion" | "wait";
  selector: string;
  value?: string;
  selectors?: SelectorFallbacks;
  timing?: StepTiming;
  assert?: AssertionProperty;
}
```

## Recorder

The `Recorder` listens to DOM events on configurable form elements. It captures:

- Text input — `input` events with debouncing
- Clicks — `click` events on buttons, links, checkboxes
- Select changes — `change` events on `<select>` elements
- Keyboard — `keydown`/`keyup` for special keys (Enter, Tab, Escape)

Each recorded step includes **fallback selectors** for resilient replay:

```ts
interface SelectorFallbacks {
  testId?: string;
  ariaRole?: string;
  ariaLabel?: string;
  labelText?: string;
  inputName?: string;
  inputType?: string;
  cssSelector?: string;
}
```

## Replayer

The `Replayer` executes a script step by step in the browser:

1. Resolve element via primary selector
2. Fall back through selector chain if element not found
3. Perform the interaction (input, click, select, etc.)
4. Wait for timing (delay, waitAfter) before next step
5. Collect assertion results

### Selector Resolution Priority

Configure selector priority order in `ReplayOptions`:

```ts
const replayer = new Replayer(script, {
  selectorTypes: ["data-testid", "aria-label", "css-selector"],
});
```

## Plugins

Plugins hook into the record/replay lifecycle:

```ts
interface KazuFiraPlugin {
  name: string;
  install(hooks: KazuFiraHooks): void;
}
```

Available hooks:
- `beforeRecord` / `afterRecord`
- `beforeStep` / `afterStep`
- `beforePlay` / `afterPlay`
- `onError`

See the [Plugins guide](/guide/plugins) for details.
