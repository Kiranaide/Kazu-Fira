# Function: csvParse()

```ts
function csvParse(csv): Record<string, string>[];
```

Defined in: packages/core/src/utils/csv-parse.ts:16

Parses a CSV string into an array of key-value records.

First line is treated as header row. Supports quoted values,
comma escaping, and empty lines.

## Parameters

### csv

`string`

Raw CSV string with header row

## Returns

`Record`\<`string`, `string`\>[]

Array of records keyed by header values

## Example

```ts
const data = csvParse("name,email\nAlice,alice@example.com");
// [{ name: "Alice", email: "alice@example.com" }]
```
