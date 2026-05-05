# Interface: StepTiming

Defined in: [packages/core/src/core/schema.ts:153](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L153)

Timing data for a single script step execution.

## Properties

### durationMs

```ts
durationMs: number;
```

Defined in: [packages/core/src/core/schema.ts:159](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L159)

***

### endTime

```ts
endTime: number;
```

Defined in: [packages/core/src/core/schema.ts:158](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L158)

***

### selector?

```ts
optional selector?: SelectorStrategy;
```

Defined in: [packages/core/src/core/schema.ts:156](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L156)

***

### startTime

```ts
startTime: number;
```

Defined in: [packages/core/src/core/schema.ts:157](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L157)

***

### stepIndex

```ts
stepIndex: number;
```

Defined in: [packages/core/src/core/schema.ts:154](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L154)

***

### type

```ts
type: "input" | "click" | "keyboard" | "assert" | "select" | "navigate" | "wait";
```

Defined in: [packages/core/src/core/schema.ts:155](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L155)
