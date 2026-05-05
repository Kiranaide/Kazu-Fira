# Data-Driven Example

Run a recorded script against multiple CSV data rows.

```ts
import { DataDrivenReplayer, csvParse } from "kazu-fira";
import { readFileSync } from "fs";
import script from "./form-script.json";

const csv = readFileSync("./data.csv", "utf-8");
const data = csvParse(csv);

const dr = new DataDrivenReplayer({ script, data, delay: 500 });
const results = await dr.run();

console.log(`Passed: ${results.passed}/${results.totalRuns}`);
```

**Directory:** [`examples/data-driven/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/data-driven)

```bash
cd examples/data-driven
bun run start
```
