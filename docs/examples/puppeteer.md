# Puppeteer Example

Export a recorded script to Puppeteer script code.

```ts
import puppeteer from "puppeteer";
import { exportToPuppeteer } from "kazu-fira";
import script from "./form-script.json";

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.goto("https://example.com/form");

const code = exportToPuppeteer(script);
// Execute the generated Puppeteer code...

await browser.close();
```

**Directory:** [`examples/puppeteer/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/puppeteer)

```bash
cd examples/puppeteer
node record.mjs
```
