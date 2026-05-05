# Function: validateScript()

```ts
function validateScript(raw): FormScript;
```

Defined in: [packages/core/src/core/migrations.ts:12](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/migrations.ts#L12)

Validates and normalizes a raw script object into a typed FormScript.

## Parameters

### raw

`unknown`

Raw script data (parsed JSON or object)

## Returns

[`FormScript`](../interfaces/FormScript.md)

Validated FormScript

## Throws

If script version is unsupported or structure is invalid
