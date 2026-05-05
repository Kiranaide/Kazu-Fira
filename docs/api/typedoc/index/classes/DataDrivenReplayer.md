# Class: DataDrivenReplayer

Defined in: packages/core/src/core/data-driven-replayer.ts:34

Replays a recorded script against multiple data rows.

Each row populates script variables, runs a fresh replay session,
and collects pass/fail results.

## Example

```ts
const dr = new DataDrivenReplayer({ script, data: csvParse(csv) });
const results = await dr.run();
console.log(`${results.passed}/${results.totalRuns} passed`);
```

## Constructors

### Constructor

```ts
new DataDrivenReplayer(options): DataDrivenReplayer;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:38

#### Parameters

##### options

[`DataDrivenReplayOptions`](../interfaces/DataDrivenReplayOptions.md)

#### Returns

`DataDrivenReplayer`

## Methods

### abort()

```ts
abort(): void;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:42

#### Returns

`void`

***

### run()

```ts
run(): Promise<{
  failed: number;
  passed: number;
  results: object[];
  totalRuns: number;
}>;
```

Defined in: packages/core/src/core/data-driven-replayer.ts:46

#### Returns

`Promise`\<\{
  `failed`: `number`;
  `passed`: `number`;
  `results`: `object`[];
  `totalRuns`: `number`;
\}\>
