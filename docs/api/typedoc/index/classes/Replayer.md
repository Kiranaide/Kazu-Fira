# Class: Replayer

Defined in: [packages/core/src/core/replayer.ts:85](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L85)

Replays a recorded FormScript step by step in the browser.

Supports variable resolution, configurable selector priority,
pause/resume, breakpoints, and granular step events.

## Example

```ts
const replayer = new Replayer({ script });
replayer.on("step:after", (p) => console.log(p));
await replayer.play();
```

## Constructors

### Constructor

```ts
new Replayer(options): Replayer;
```

Defined in: [packages/core/src/core/replayer.ts:98](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L98)

#### Parameters

##### options

[`ReplayOptions`](../interfaces/ReplayOptions.md)

#### Returns

`Replayer`

## Accessors

### speedMultiplier

#### Get Signature

```ts
get speedMultiplier(): number;
```

Defined in: [packages/core/src/core/replayer.ts:104](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L104)

##### Returns

`number`

#### Set Signature

```ts
set speedMultiplier(value): void;
```

Defined in: [packages/core/src/core/replayer.ts:108](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L108)

##### Parameters

###### value

`number`

##### Returns

`void`

***

### state

#### Get Signature

```ts
get state(): ReplayerState;
```

Defined in: [packages/core/src/core/replayer.ts:112](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L112)

##### Returns

[`ReplayerState`](../type-aliases/ReplayerState.md)

## Methods

### abort()

```ts
abort(): void;
```

Defined in: [packages/core/src/core/replayer.ts:405](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L405)

#### Returns

`void`

***

### addBreakpoint()

```ts
addBreakpoint(stepIndex): void;
```

Defined in: [packages/core/src/core/replayer.ts:409](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L409)

#### Parameters

##### stepIndex

`number`

#### Returns

`void`

***

### clearBreakpoints()

```ts
clearBreakpoints(): void;
```

Defined in: [packages/core/src/core/replayer.ts:421](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L421)

#### Returns

`void`

***

### getBreakpoints()

```ts
getBreakpoints(): number[];
```

Defined in: [packages/core/src/core/replayer.ts:417](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L417)

#### Returns

`number`[]

***

### getCurrentStepIndex()

```ts
getCurrentStepIndex(): number;
```

Defined in: [packages/core/src/core/replayer.ts:425](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L425)

#### Returns

`number`

***

### off()

```ts
off(eventName, listener): void;
```

Defined in: [packages/core/src/core/replayer.ts:438](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L438)

#### Parameters

##### eventName

`ReplayerEventName`

##### listener

`ReplayerListener`

#### Returns

`void`

***

### on()

```ts
on(eventName, listener): () => void;
```

Defined in: [packages/core/src/core/replayer.ts:429](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L429)

#### Parameters

##### eventName

`ReplayerEventName`

##### listener

`ReplayerListener`

#### Returns

() => `void`

***

### pause()

```ts
pause(): Promise<void>;
```

Defined in: [packages/core/src/core/replayer.ts:359](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L359)

#### Returns

`Promise`\<`void`\>

***

### play()

```ts
play(params?): Promise<ReplayPerformanceResult>;
```

Defined in: [packages/core/src/core/replayer.ts:116](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L116)

#### Parameters

##### params?

###### speed?

`number`

#### Returns

`Promise`\<[`ReplayPerformanceResult`](../interfaces/ReplayPerformanceResult.md)\>

***

### removeBreakpoint()

```ts
removeBreakpoint(stepIndex): void;
```

Defined in: [packages/core/src/core/replayer.ts:413](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L413)

#### Parameters

##### stepIndex

`number`

#### Returns

`void`

***

### resume()

```ts
resume(): void;
```

Defined in: [packages/core/src/core/replayer.ts:368](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L368)

#### Returns

`void`

***

### skipToStep()

```ts
skipToStep(n): void;
```

Defined in: [packages/core/src/core/replayer.ts:319](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L319)

#### Parameters

##### n

`number`

#### Returns

`void`

***

### stepForward()

```ts
stepForward(): Promise<void>;
```

Defined in: [packages/core/src/core/replayer.ts:375](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L375)

#### Returns

`Promise`\<`void`\>

***

### stop()

```ts
stop(): void;
```

Defined in: [packages/core/src/core/replayer.ts:399](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/replayer.ts#L399)

#### Returns

`void`
