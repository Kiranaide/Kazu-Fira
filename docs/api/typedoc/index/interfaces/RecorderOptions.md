# Interface: RecorderOptions

Defined in: [packages/core/src/core/types.ts:65](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L65)

Configuration options for the Recorder.

## Properties

### captureDelay?

```ts
optional captureDelay?: boolean;
```

Defined in: [packages/core/src/core/types.ts:68](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L68)

***

### hooks?

```ts
optional hooks?: KazuFiraHooks;
```

Defined in: [packages/core/src/core/types.ts:71](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L71)

***

### ignore?

```ts
optional ignore?: string[];
```

Defined in: [packages/core/src/core/types.ts:67](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L67)

***

### observeShadowRoots?

```ts
optional observeShadowRoots?: (onShadowRoot) => () => void;
```

Defined in: [packages/core/src/core/types.ts:70](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L70)

#### Parameters

##### onShadowRoot

(`root`) => `void`

#### Returns

() => `void`

***

### onAction?

```ts
optional onAction?: (action) => void;
```

Defined in: [packages/core/src/core/types.ts:69](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L69)

#### Parameters

##### action

[`RecordedAction`](RecordedAction.md)

#### Returns

`void`

***

### root?

```ts
optional root?: HTMLElement | ShadowRoot;
```

Defined in: [packages/core/src/core/types.ts:66](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/types.ts#L66)
