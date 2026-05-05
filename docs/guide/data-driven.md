# Data-Driven Testing

## Overview

`DataDrivenReplayer` runs a single script against multiple data rows. Each row populates variables in the script context.

## CSV Data

```csv
name,email,role
Alice,alice@example.com,Developer
Bob,bob@example.com,QA
Charlie,charlie@example.com,Developer
```

## Usage

```ts
import { DataDrivenReplayer, csvParse } from "kazu-fira";
import script from "./form-script.json";
import csv from "./data.csv?raw";

const data = csvParse(csv);
const replayer = new DataDrivenReplayer(script, data, {
  delay: 500,
  onRunComplete: (result) => {
    console.log(`Run ${result.run}: ${result.passed ? "PASS" : "FAIL"}`);
  },
});

const results = await replayer.playAll();
console.log(`Passed: ${results.passed}/${results.total}`);
```

## Variables in Script Steps

Use `&#123;&#123;variableName&#125;&#125;` in step values:

```json
{
  "steps": [
    { "type": "input", "selector": "#name", "value": "{{name}}" },
    { "type": "input", "selector": "#email", "value": "{{email}}" },
    { "type": "select", "selector": "#role", "value": "{{role}}" }
  ]
}
```

## Built-in Variables

| Variable | Description |
|----------|-------------|
| `&#123;&#123;timestamp&#125;&#125;` | Current Unix timestamp |
| `&#123;&#123;uuid&#125;&#125;` | Random UUID v4 |
| `&#123;&#123;date&#125;&#125;` | Current ISO date string |
| `&#123;&#123;randomInt(min,max)&#125;&#125;` | Random integer in range |

## Custom Variables

Pass custom resolvers in `ScriptContext`:

```ts
const replayer = new Replayer(script, {
  context: {
    variables: {
      apiKey: () => process.env.API_KEY!,
      runId: () => crypto.randomUUID(),
    },
  },
});
```
