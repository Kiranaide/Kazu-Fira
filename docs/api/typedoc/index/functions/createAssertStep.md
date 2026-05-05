# Function: createAssertStep()

```ts
function createAssertStep(
   selector, 
   property, 
   expected?): AssertStep;
```

Defined in: [packages/core/src/core/assertion-engine.ts:22](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/assertion-engine.ts#L22)

Creates an assertion step for verifying element state during replay.

## Parameters

### selector

[`SelectorStrategy`](../type-aliases/SelectorStrategy.md)

Selector strategy for the target element

### property

[`AssertionProperty`](../type-aliases/AssertionProperty.md)

Property to assert (value, text, visible, checked)

### expected?

`string` \| `boolean`

Expected value for the property

## Returns

`AssertStep`

Configured AssertStep
