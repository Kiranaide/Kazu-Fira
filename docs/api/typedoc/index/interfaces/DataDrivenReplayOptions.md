# Interface: DataDrivenReplayOptions

Defined in: packages/core/src/core/data-driven-replayer.ts:6

Options for configuring DataDrivenReplayer behavior.

## Properties

### data

```ts
data: Iterable<Record<string, string>>;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:8

***

### delay?

```ts
optional delay?: number;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:10

***

### onBeforeAction?

```ts
optional onBeforeAction?: (action) => boolean | Promise<boolean>;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:12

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

Defined in: packages/core/src/core/data-driven-replayer.ts:13

#### Parameters

##### action

[`FormScriptStep`](../type-aliases/FormScriptStep.md)

##### error

`Error`

#### Returns

`"skip"` \| `"abort"`

***

### onRunComplete?

```ts
optional onRunComplete?: (result, row, index) => void;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:14

#### Parameters

##### result

###### duration

`number`

###### error?

`Error`

###### success

`boolean`

##### row

`Record`\<`string`, `string`\>

##### index

`number`

#### Returns

`void`

***

### script

```ts
script: FormScript;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:7

***

### selectorTypes?

```ts
optional selectorTypes?: SelectorTypePriority[];
```

Defined in: packages/core/src/core/data-driven-replayer.ts:11

***

### speed?

```ts
optional speed?: number;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:9
