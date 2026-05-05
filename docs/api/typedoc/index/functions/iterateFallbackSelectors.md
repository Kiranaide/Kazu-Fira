# Function: iterateFallbackSelectors()

```ts
function iterateFallbackSelectors(fallbacks): Generator<string, void, unknown>;
```

Defined in: [packages/core/src/core/selector.ts:13](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/selector.ts#L13)

Yields CSS query strings from fallback selectors in priority order.

## Parameters

### fallbacks

[`SelectorFallbacks`](../interfaces/SelectorFallbacks.md)

Fallback selector data

## Returns

`Generator`\<`string`, `void`, `unknown`\>

## Yields

CSS query string for each available fallback
