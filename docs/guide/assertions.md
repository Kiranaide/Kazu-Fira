# Assertions

## Overview

Assertions verify form state during replay. Each assertion step checks a condition and records pass/fail.

## Assertion Steps

Add assertion steps to your script:

```ts
import { createAssertStep } from "kazu-fira";

const step = createAssertStep("#name", {
  property: "value",
  expected: "Alice",
});
```

## Assertion Properties

| Property | Checks |
|----------|--------|
| `value` | Input field value |
| `textContent` | Element text |
| `checked` | Checkbox/radio checked state |
| `disabled` | Disabled state |
| `visible` | Element visibility |
| `count` | Number of matching elements |

## Results

Assertion results are collected in `ReplayPerformanceResult`:

```ts
interface AssertionResult {
  stepIndex: number;
  assertion: AssertionProperty;
  selector: string;
  expected: string;
  actual: string;
  passed: boolean;
  error?: string;
}
```

## Example

```ts
import { Replayer, createAssertStep } from "kazu-fira";

const script = {
  version: 2,
  metadata: {},
  steps: [
    { type: "input", selector: "#email", value: "test@example.com" },
    createAssertStep("#email", { property: "value", expected: "test@example.com" }),
  ],
};

const replayer = new Replayer(script);
const result = await replayer.play();
console.log(result.assertions);
// [{ stepIndex: 1, passed: true, expected: "test@example.com", actual: "test@example.com" }]
```

## Throwing on Failure

```ts
import { AssertionError, Replayer } from "kazu-fira";

const replayer = new Replayer(script, { throwOnAssertionFail: true });
try {
  await replayer.play();
} catch (e) {
  if (e instanceof AssertionError) {
    console.error("Assertion failed:", e.message);
  }
}
```
