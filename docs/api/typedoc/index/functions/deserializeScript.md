# Function: deserializeScript()

```ts
function deserializeScript(raw): FormScript;
```

Defined in: [packages/core/src/core/serializer.ts:22](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/serializer.ts#L22)

Deserializes a JSON string into a validated FormScript.

## Parameters

### raw

`string`

JSON string to deserialize

## Returns

[`FormScript`](../interfaces/FormScript.md)

Validated FormScript

## Throws

If JSON is invalid or script is malformed
