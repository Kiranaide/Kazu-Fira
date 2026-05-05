# Type Alias: FormScriptStep

```ts
type FormScriptStep = 
  | {
  fallbacks?: SelectorFallbacks;
  metadata?: StepMetadata;
  selector: SelectorStrategy;
  timestamp: number;
  type: "input";
  value: string;
}
  | {
  fallbacks?: SelectorFallbacks;
  metadata?: StepMetadata;
  selector: SelectorStrategy;
  timestamp: number;
  type: "click";
}
  | {
  fallbacks?: SelectorFallbacks;
  key: string;
  metadata?: StepMetadata;
  selector: SelectorStrategy;
  timestamp: number;
  type: "keyboard";
}
  | {
  fallbacks?: SelectorFallbacks;
  metadata?: StepMetadata;
  selector: SelectorStrategy;
  timestamp: number;
  type: "select";
  value: string;
}
  | {
  timestamp: number;
  triggeredBy?: "link" | "form" | "script" | "popstate";
  type: "navigate";
  url: string;
}
  | {
  ms: number;
  type: "wait";
}
  | AssertStep;
```

Defined in: [packages/core/src/core/schema.ts:108](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L108)

Discriminated union of all possible script step types.

- `input` — text entry on input/textarea elements
- `click` — mouse click on interactive elements
- `keyboard` — special key press (Enter, Tab, Escape)
- `select` — option selection on select elements
- `navigate` — page navigation (link, form, popstate)
- `wait` — pause for a duration
- `assert` — element state assertion
