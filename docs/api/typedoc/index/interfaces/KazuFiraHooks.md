# Interface: KazuFiraHooks

Defined in: [packages/core/src/core/types.ts:100](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L100)

Lifecycle hooks called during record and replay.

## Properties

### onError?

```ts
optional onError?: (err, context) => void;
```

Defined in: [packages/core/src/core/types.ts:107](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L107)

#### Parameters

##### err

`Error`

##### context

`"record"` \| `"replay"`

#### Returns

`void`

***

### onRecordStart?

```ts
optional onRecordStart?: () => void;
```

Defined in: [packages/core/src/core/types.ts:101](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L101)

#### Returns

`void`

***

### onRecordStop?

```ts
optional onRecordStop?: (script) => void;
```

Defined in: [packages/core/src/core/types.ts:102](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L102)

#### Parameters

##### script

[`FormScript`](FormScript.md)

#### Returns

`void`

***

### onReplayEnd?

```ts
optional onReplayEnd?: (script, status) => void;
```

Defined in: [packages/core/src/core/types.ts:106](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L106)

#### Parameters

##### script

[`FormScript`](FormScript.md)

##### status

`"success"` \| `"error"`

#### Returns

`void`

***

### onReplayStart?

```ts
optional onReplayStart?: (script) => void;
```

Defined in: [packages/core/src/core/types.ts:104](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L104)

#### Parameters

##### script

[`FormScript`](FormScript.md)

#### Returns

`void`

***

### onReplayStep?

```ts
optional onReplayStep?: (step, index) => void;
```

Defined in: [packages/core/src/core/types.ts:105](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L105)

#### Parameters

##### step

[`FormScriptStep`](../type-aliases/FormScriptStep.md)

##### index

`number`

#### Returns

`void`

***

### onStep?

```ts
optional onStep?: (step) => FormScriptStep | null;
```

Defined in: [packages/core/src/core/types.ts:103](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L103)

#### Parameters

##### step

[`FormScriptStep`](../type-aliases/FormScriptStep.md)

#### Returns

[`FormScriptStep`](../type-aliases/FormScriptStep.md) \| `null`
