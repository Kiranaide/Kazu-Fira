# Function: resolveByFormSelectorStrategy()

```ts
function resolveByFormSelectorStrategy(selector, root?): Element | null;
```

Defined in: [packages/core/src/core/selector.ts:323](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/selector.ts#L323)

Resolves an element using a FormSelectorStrategy, with shadow DOM fallback.

## Parameters

### selector

[`SelectorStrategy`](../type-aliases/SelectorStrategy.md)

Selector strategy to resolve

### root?

`ShadowRoot` \| `Document`

Root node to search (default: document)

## Returns

`Element` \| `null`

Found element or null
