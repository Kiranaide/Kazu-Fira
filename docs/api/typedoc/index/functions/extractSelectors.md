# Function: extractSelectors()

```ts
function extractSelectors(el): ElementSelector;
```

Defined in: [packages/core/src/core/selector.ts:39](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/selector.ts#L39)

Extracts all selector strategies from a DOM element, ranked by confidence.

## Parameters

### el

`Element`

Target DOM element

## Returns

`ElementSelector`

Ranked selector strategies with metadata
