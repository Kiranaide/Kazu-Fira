# Playwright Example

Export a recorded script to Playwright test code.

```ts
import { exportToPlaywright } from "kazu-fira";
import { test, expect } from "@playwright/test";
import script from "./form-script.json";

test("fill form", async ({ page }) => {
  await page.goto("https://example.com/form");
  const code = exportToPlaywright(script);
  // Execute the generated Playwright code...
});
```

**Directory:** [`examples/playwright/`](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/tree/main/examples/playwright)

```bash
cd examples/playwright
bun run test
```
