# Class: Recorder

Defined in: [packages/core/src/core/recorder.ts:121](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/recorder.ts#L121)

Records user interactions with form elements in the browser.

Captures clicks, text input, select changes, keyboard events,
and navigation. Stores fallback selectors for resilient replay.

## Example

```ts
const recorder = new Recorder();
recorder.start();
// user interacts with the form...
const script = recorder.stop();
```

## Constructors

### Constructor

```ts
new Recorder(options?): Recorder;
```

Defined in: [packages/core/src/core/recorder.ts:135](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/recorder.ts#L135)

#### Parameters

##### options?

[`RecorderOptions`](../interfaces/RecorderOptions.md) = `{}`

#### Returns

`Recorder`

## Methods

### getState()

```ts
getState(): RecorderState;
```

Defined in: [packages/core/src/core/recorder.ts:139](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/recorder.ts#L139)

#### Returns

[`RecorderState`](../interfaces/RecorderState.md)

***

### start()

```ts
start(): void;
```

Defined in: [packages/core/src/core/recorder.ts:143](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/recorder.ts#L143)

#### Returns

`void`

***

### stop()

```ts
stop(): RecordedScript;
```

Defined in: [packages/core/src/core/recorder.ts:160](https://github.com/Kiranaide/Kazu-Fira/blob/54030219375afc011303dd2c5d724fc590f76cc4/packages/core/src/core/recorder.ts#L160)

#### Returns

[`RecordedScript`](../interfaces/RecordedScript.md)
