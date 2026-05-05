# Type Alias: SelectorStrategy

```ts
type SelectorStrategy = 
  | {
  kind: "id";
  value: string;
}
  | {
  kind: "name";
  value: string;
}
  | {
  attr: string;
  kind: "data";
  value: string;
}
  | {
  kind: "aria";
  value: string;
}
  | {
  kind: "css";
  value: string;
};
```

Defined in: [packages/core/src/core/schema.ts:13](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/schema.ts#L13)

Discriminated union of selector strategies for element resolution.

- `id` — matches by element id
- `name` — matches by input name attribute
- `data` — matches by data-* attribute
- `aria` — matches by aria-label
- `css` — arbitrary CSS selector
