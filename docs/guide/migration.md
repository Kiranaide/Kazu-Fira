# Script Migration (v1 → v2)

## Why Migrate?

v2 scripts offer:
- Resilient selectors with fallback chains
- Dynamic variable resolution
- Structured assertion results
- Granular events (step:before, step:after)

## Migration

```ts
import { validateScript, createEmptyScript } from "kazu-fira";

// Validate a script (detects version)
const valid = validateScript(script);

// Create a v2 skeleton
const script = createEmptyScript({
  title: "My Form",
  url: "https://example.com/form",
});
```

## Manual Changes

### Step Structure

v1 step:
```json
{ "type": "input", "id": "name", "value": "Alice" }
```

v2 step:
```json
{ "type": "input", "selector": "#name", "value": "Alice", "selectors": { "cssSelector": "#name", "inputName": "name" } }
```

### Metadata

v1 scripts use a flat structure. v2 scripts require:
- `version: 2` at the root
- `metadata` object with `url`, `recordedAt`, `selectors`
- `steps` array with fully qualified steps

## Programmatic Migration

```ts
import { migrateScript } from "kazu-fira/migrations";

const v2Script = migrateScript(v1Script);
```

The migration tool:
1. Converts flat selectors to `SelectorFallbacks`
2. Adds default timing values
3. Sets version to 2
4. Validates the output script
