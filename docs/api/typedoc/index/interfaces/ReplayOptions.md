# Interface: ReplayOptions

Defined in: [packages/core/src/core/types.ts:83](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L83)

Configuration options for the Replayer.

## Properties

### allowCrossOriginReplay?

```ts
optional allowCrossOriginReplay?: boolean;
```

Defined in: [packages/core/src/core/types.ts:86](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L86)

***

### context?

```ts
optional context?: ScriptContext;
```

Defined in: [packages/core/src/core/types.ts:96](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L96)

***

### expectedOrigin?

```ts
optional expectedOrigin?: string;
```

Defined in: [packages/core/src/core/types.ts:85](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L85)

***

### highlight?

```ts
optional highlight?: boolean;
```

Defined in: [packages/core/src/core/types.ts:92](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L92)

***

### highlightElement?

```ts
optional highlightElement?: (el) => void;
```

Defined in: [packages/core/src/core/types.ts:93](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L93)

#### Parameters

##### el

`Element`

#### Returns

`void`

***

### hooks?

```ts
optional hooks?: KazuFiraHooks;
```

Defined in: [packages/core/src/core/types.ts:94](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L94)

***

### onAfterAction?

```ts
optional onAfterAction?: (action, el) => void;
```

Defined in: [packages/core/src/core/types.ts:90](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L90)

#### Parameters

##### action

[`FormScriptStep`](../type-aliases/FormScriptStep.md)

##### el

`Element` \| `null`

#### Returns

`void`

***

### onBeforeAction?

```ts
optional onBeforeAction?: (action) => boolean | Promise<boolean>;
```

Defined in: [packages/core/src/core/types.ts:89](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L89)

#### Parameters

##### action

[`FormScriptStep`](../type-aliases/FormScriptStep.md)

#### Returns

`boolean` \| `Promise`\<`boolean`\>

***

### onError?

```ts
optional onError?: (action, error) => "skip" | "abort";
```

Defined in: [packages/core/src/core/types.ts:91](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L91)

#### Parameters

##### action

[`FormScriptStep`](../type-aliases/FormScriptStep.md)

##### error

`Error`

#### Returns

`"skip"` \| `"abort"`

***

### script

```ts
script: FormScript;
```

Defined in: [packages/core/src/core/types.ts:84](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L84)

***

### selectorTypes?

```ts
optional selectorTypes?: SelectorTypePriority[];
```

Defined in: [packages/core/src/core/types.ts:95](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L95)

***

### slowThreshold?

```ts
optional slowThreshold?: number;
```

Defined in: [packages/core/src/core/types.ts:88](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L88)

***

### speedMultiplier?

```ts
optional speedMultiplier?: number;
```

Defined in: [packages/core/src/core/types.ts:87](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L87)
