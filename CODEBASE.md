# CODEBASE.md — kazu-fira

## Project Overview

- **Name:** `kazu-fira` (monorepo: `kazu-fira-monorepo`)
- **Version:** 4.0.0
- **Desc:** Framework-agnostic form recorder and replayer for browser apps. Zero runtime dependencies.
- **License:** MIT
- **Author:** ItsKazu
- **Repo:** https://github.com/Kiranaide/Kazu-Fira
- **Package Manager:** Bun >=1.2 | **Node:** >=20
- **Type:** `module` (ESM) | **Side effects:** `false`

---

## Directory Structure

```
/
├── packages/core/          # Published library (kazu-fira)
│   ├── src/
│   │   ├── index.ts        # Public API entry
│   │   ├── core/
│   │   │   ├── types.ts    # Internal types (RecorderOptions, ReplayOptions, hooks, plugins)
│   │   │   ├── schema.ts   # Canonical data model (FormScript, SelectorStrategy, steps)
│   │   │   ├── recorder.ts # Recorder class (888 lines)
│   │   │   ├── replayer.ts # Replayer class (1102 lines)
│   │   │   ├── selector.ts # Selector strategy engine (449 lines)
│   │   │   ├── serializer.ts # serializeScript / deserializeScript
│   │   │   ├── migrations.ts # validateScript / createEmptyScript
│   │   │   └── script-normalizer.ts # normalizeScriptInput wrapper
│   │   ├── adapters/       # Public subpath exports (kazu-fira/adapters)
│   │   ├── exporters/
│   │   │   └── playwright.exporter.ts # Playwright/Puppeteer code gen (247 lines)
│   │   └── utils/
│   │       ├── dom.ts      # getEventTargetElement, isFormField, matchesAnySelector
│   │       ├── nanoid.ts   # Custom nanoid (crypto.getRandomValues, 12 chars)
│   │       └── timing.ts   # sleep, applySpeed
│   └── tests/
│       ├── setup.ts        # JSDOM polyfill
│       ├── unit/           # recorder, replayer, selector, serializer, migrations, hooks, exporter
│       ├── integration/    # vanilla, vue-form, react-form, tree-shake-fixture
│       └── e2e/            # shadow-dom, record-replay (Playwright + Vitest)
│
├── apps/ext/               # Internal Chrome Extension (not published)
│   ├── src/
│   │   ├── main.tsx        # Vite + React 19 dev shell entry
│   │   ├── App.tsx         # Dev workspace playground (242 lines)
│   │   ├── session-types.ts # StoredSessionV2, SessionStep
│   │   ├── storage.ts      # localStorage CRUD for scripts
│   │   ├── styles.css      # Dark theme (135 lines)
│   │   ├── adapters/       # shadow-dom.ts, spa-router.ts
│   │   ├── cli/            # Proxy server, detector, injector, WebSocket, recording-store, etc.
│   │   ├── extension/      # background.ts, content-entry.ts, storage-adapter.ts, messages.ts
│   │   ├── toolbox/        # core-facade.ts, log-manager.ts, mount-toolbox.ts (1172 lines)
│   │   └── utils/          # ws-adapter.ts
│   └── scripts/            # export-ext.mjs, zip-ext.mjs
│
├── examples/               # basic-form.html, react, vue, vanailla, svelte READMEs
├── scripts/                # release.mjs, sync-versions.mjs, tree-shake-smoke.mjs
├── .changeset/             # Changesets config
├── .github/workflows/      # release.yml CI
├── biome.json              # Linter/formatter (Biome v2, spaces, 2 indent, 100 width)
├── tsconfig.base.json      # Target ES2022, module ESNext, bundler resolution, strict
├── playwright.config.ts    # E2E: chromium headless, examples served on :4321
└── package.json            # Workspaces orchestration
```

---

## Build System

### Library (`packages/core`) — tsup
```bash
bun run build:core  # or: bun run --filter kazu-fira build
```
- Entry: `src/index.ts`, `src/adapters/index.ts`
- Formats: CJS (`.cjs`) + ESM (`.mjs`) + IIFE (`.js`, global `KazuFira`)
- `dts: true`, `treeshake: true`, `minify: true`
- Target: `es2022`
- `console`/`debugger` dropped in production

### Extension (`apps/ext`) — Vite
```bash
bun run build:ext   # type-check + vite build + copy manifest
```
- Dev shell: `vite.config.ts` (React plugin, path aliases to core source)
- Extension build: `vite.ext.config.ts` (background.ts + content-entry.ts → `dist-ext/`)

### Full Build
```bash
bun run build   # core → ext (sequentially)
```

---

## Testing

### Vitest (unit + integration + some e2e)
```bash
bun run test            # Both workspaces
bun test --filter kazu-fira  # Core only
```

- **Environment:** jsdom (via `tests/setup.ts`)
- **Coverage:** v8 provider, thresholds: lines 80%, functions 80%, branches 75%
- **Covered files:** migrations, recorder, replayer, selector, serializer, script-normalizer

### Playwright (e2e)
- Config: `playwright.config.ts` — chromium headless, examples on `:4321`
- Tests: `packages/core/tests/e2e/`

---

## Code Quality

### Lint/Format — Biome
```bash
bun run lint       # biome check
bun run lint:fix   # biome check --apply
bun run format     # biome format
```

### Type Check
```bash
bun run type-check  # tsc --noEmit across both workspaces
```

### Tree Shake Smoke Test
```bash
bun run test:tree-shake  # Verifies serializeScript imports don't pull in Recorder/Replayer
```

---

## Release Process

```bash
bun run release  # scripts/release.mjs
```

1. Guards: clean git, main branch, GH CLI auth
2. Optional: creates changeset for typed release (hotfix/minor/major)
3. Quality gates: type-check → test → build
4. `bunx changeset version` → sync versions → `bun install` → commit
5. `bunx changeset publish` → npm publish + git tag
6. `git push --follow-tags` → GitHub release via `gh release create`

CI (`.github/workflows/release.yml`): On push to `main` — checkout → bun ci → type-check → lint → test → install Playwright → e2e → build → tree-shake → ext artifact → changesets/action PR or publish.

---

## Public API (`kazu-fira`)

### Classes
| Export | File | Description |
|--------|------|-------------|
| `Recorder` | `core/recorder.ts` | Record form interactions. `start()`/`stop()`/`getState()` |
| `Replayer` | `core/replayer.ts` | Replay scripts. `play()`/`pause()`/`resume()`/`stepForward()`/`stop()` + breakpoints + events |

### Functions
| Export | Source | Signature |
|--------|--------|-----------|
| `createEmptyScript(name?)` | `migrations.ts` | → `FormScript` |
| `validateScript(raw)` | `migrations.ts` | → `FormScript` (throws on invalid) |
| `normalizeScriptInput(raw)` | `script-normalizer.ts` | Thin wrapper around validateScript |
| `serializeScript(script, pretty?)` | `serializer.ts` | → `string` |
| `deserializeScript(raw)` | `serializer.ts` | → `FormScript` |
| `createAssertStep(assertion, selector?)` | `replayer.ts` | → `FormScriptStep` |
| `extractSelectors(el)` | `selector.ts` | → `SelectorStrategy[]` |
| `resolveByFormSelectorStrategy(strategy)` | `selector.ts` | → CSS selector string |
| `toFormSelectorStrategy(selector)` | `selector.ts` | Converts `SelectorStrategy` to schema format |
| `exportToPlaywright(script, opts?)` | `exporters/playwright.exporter.ts` | → string of generated code |
| `exportToPuppeteer(script, opts?)` | `exporters/playwright.exporter.ts` | → string of generated code |
| `applyPlugins(plugins, hooks)` | `index.ts` | → `KazuFiraHooks` (installs plugins) |

### Subpath: `kazu-fira/adapters`
- Re-exports `exportToPlaywright`, `exportToPuppeteer` from exporters

### Exceptions
- `AssertionError` — thrown during replay assertion failures (exported from `replayer.ts`)

---

## Data Model (`core/schema.ts`)

### `FormScript` (version 2)
```ts
{
  version: 2,
  id: string,
  name: string,
  createdAt: number,
  updatedAt: number,
  origin: string,        // page URL where recorded
  steps: FormScriptStep[]
}
```

### `FormScriptStep` — discriminated union (7 types)
| Type | Fields | Description |
|------|--------|-------------|
| `input` | selector, value, timestamp, metadata? | Text/field input |
| `click` | selector, timestamp, metadata? | Click element |
| `keyboard` | selector, key, timestamp, metadata? | Key press (Enter/Tab/Escape) |
| `select` | selector, value, timestamp, metadata? | Select/dropdown choice |
| `navigate` | url, timestamp, triggeredBy? | Page navigation |
| `wait` | ms | Pause execution |
| `assert` | selector?, assertion, property?, expected?, operator?, timestamp | DOM assertion |

### `SelectorStrategy` — discriminated union
| Kind | Value Field | Example |
|------|-------------|---------|
| `id` | value | `#email` |
| `name` | value | `[name="email"]` |
| `data` | attr + value | `[data-testid="submit"]` |
| `aria` | value | `[aria-label="Email"]` |
| `css` | value | Raw CSS selector |

### `SelectorStrategy` (internal — `core/types.ts`)
- Same shape but with `type: "id" | "name" | "aria-label" | "data-testid" | "css" | "xpath"` and `confidence: number`

### `StepMetadata` — optional on steps
```ts
{
  controlType?: "text" | "currency" | "native-select" | "react-select" | "datepicker" | "button" | "unknown";
  commitReason?: "input" | "change" | "blur" | "tab" | "enter" | "option-select" | "calendar-day" | "click" | "keyboard" | "unknown";
  normalizedValue?: string;
  optionId?: string;
  optionLabel?: string;
  selectorSource?: "testid" | "role" | "label" | "placeholder" | "name" | "id" | "css";
  selectorConfidence?: "high" | "medium" | "low";
}
```

---

## Recorder Architecture (`core/recorder.ts`)

### Flow
1. `start()` → attaches capture-phase listeners on root (default `document.body`)
2. Listens for: `input`, `change`, `focus`, `blur`, `click`, `keydown`, `submit`
3. Also watches `popstate` and `hashchange` for navigation
4. On each event → extracts selectors, creates `RecordedAction` + `FormScriptStep`
5. **Input coalescing:** consecutive inputs on same field within 1500ms merge into one step
6. `stop()` → returns `RecordedScript` with canonical `steps` + raw `actions`

### Selector Priority (highest to lowest)
1. `id` — if not dynamic (skips patterns `:r\d`, `react-aria\d*`, `react-select-\d+-\w+`)
2. `name` attribute
3. Data attrs: `data-testid`, `data-cy`, `data-qa`, `data-id`
4. Other attrs: placeholder, inputmode, autocomplete, readonly, aria-describedby, data-value
5. `aria-label`
6. CSS selector — with uniqueness check, nth-of-type heuristics, dynamic class filtering

### Framework Smart Detection
- **React-Select:** Detects combobox + option clicks → produces `select` steps with `controlType: "react-select"`, captures `optionId`/`optionLabel`
- **React-Datepicker:** Detects by class names, collapses month/year/day changes → single `input` with `normalizedValue` (ISO date)
- **Multi-select:** Captures as comma-separated string values

### Options (`RecorderOptions`)
```ts
{
  root?: HTMLElement | ShadowRoot;
  ignore?: string[];            // CSS selectors to skip
  captureDelay?: boolean;
  onAction?: (action: RecordedAction) => void;
  observeShadowRoots?: (onShadowRoot: (root: ShadowRoot) => void) => () => void;
  hooks?: KazuFiraHooks;
}
```

---

## Replayer Architecture (`core/replayer.ts`)

### State Machine
```
idle → playing → paused → stopped/done
```

### Flow for each step
1. Resolve element using selector strategies (retry with timeout based on confidence)
   - Low confidence: 2800ms, Medium: 1800ms, High: 1200ms, polls every 120ms
2. Execute step action
3. Fire callbacks/events

### Step Execution Details

| Step Type | Implementation |
|-----------|----------------|
| **input** | Native value setter (`Object.getOwnPropertyDescriptor` bypass for React controlled inputs). Optional `typeLikeHuman` (char-by-char at 12ms each) |
| **select** | Native multi-select via `||` separator. React-select via mousedown/mouseup/click |
| **click** | Element.click(). Special path for form submit buttons and react-select controls |
| **keyboard** | keydown dispatch |
| **wait** | `sleep(ms / speed)` |
| **navigate** | Logged, not executed |
| **assert** | DOM checks: visible, hidden, enabled, disabled, text, value, count, contains |

### Datepicker Replay
1. Click trigger to open
2. Wait for aria-label matching day
3. Fallback: search DOM for `normalizedValue`

### Controls
- `play(params?)`, `pause()`, `resume()`, `stepForward()`, `stop()`, `abort()`
- Breakpoints: `addBreakpoint(index)`, `removeBreakpoint(index)`, `clearBreakpoints()`, `getBreakpoints()`
- Events: `on('step' | 'pause' | 'resume' | 'done' | 'breakpoint')`

### Options (`ReplayOptions`)
```ts
{
  script: FormScript;
  expectedOrigin?: string;
  allowCrossOriginReplay?: boolean;
  speedMultiplier?: number;   // 0.1-10x
  slowThreshold?: number;
  onBeforeAction?: (step) => boolean | Promise<boolean>;
  onAfterAction?: (step, el) => void;
  onError?: (step, error) => "skip" | "abort";
  highlight?: boolean;
  highlightElement?: (el) => void;
  hooks?: KazuFiraHooks;
}
```

---

## Exporter (`exporters/playwright.exporter.ts`)

### Smart Selector Mapping (to `toTargetExpression`)
| Selector Kind | Playwright Expression |
|---------------|----------------------|
| `id` | `page.locator('#...')` |
| `name` | `page.locator('[name=...]')` |
| `aria` | `page.getByLabel('...')` |
| `data` + `placeholder` | `page.getByPlaceholder('...')` |
| `data` + `data-testid` | `page.getByTestId('...')` |
| Other `data` | `page.locator('[attr=...]')` |
| `css` | `page.locator('...')` |

### Options (`ExportOptions`)
```ts
{
  framework: "playwright" | "puppeteer";
  language: "typescript" | "javascript";
  outputFormat: "test" | "script";
  includeAssertions: boolean;
  includeComments: boolean;
  stableMode: boolean;
  testName?: string;
}
```

---

## Hooks & Plugin System

### `KazuFiraHooks`
```ts
{
  onRecordStart?: () => void;
  onRecordStop?: (script: FormScript) => void;
  onStep?: (step: FormScriptStep) => FormScriptStep | null;  // filter/modify
  onReplayStart?: (script: FormScript) => void;
  onReplayStep?: (step: FormScriptStep, index: number) => void;
  onReplayEnd?: (script: FormScript, status: "success" | "error") => void;
  onError?: (err: Error, context: "record" | "replay") => void;
}
```

### Plugin Pattern
```ts
interface KazuFiraPlugin {
  name: string;
  install(hooks: KazuFiraHooks): void;
}
```
Usage: `applyPlugins([plugin1, plugin2], hooks)` returns merged `KazuFiraHooks`.

---

## Extension Architecture (`apps/ext`)

### Three Delivery Paths
1. **Dev Shell** — Vite 8 + React 19 app (development/testing in browser)
2. **Chrome Extension (MV3)** — background service worker + content script injection
3. **CLI Proxy** — HTTP proxy that injects toolbox into HTML responses

### Chrome Extension
- **Manifest V3** — background service worker, `activeTab` + `scripting` permissions
- **Background (`background.ts`):** icon click toggles auto-inject, tab update re-injection, origin tracking in `chrome.storage.local`
- **Content Script (`content-entry.ts`):** preloads chrome.storage → localStorage, mounts toolbox, bridges storage sync

### CLI Proxy (`cli/proxy.ts`)
- HTTP proxy using Node.js `http`/`https`/`net`
- Injects `<script>` into HTML before `</body>`
- Serves toolbox bundle via Vite dynamic build at `/__toolbox/client.js`
- WebSocket server at `/__toolbox/ws` for recording save / log messages
- Handles brotli/gzip/deflate decompression/recompression
- **Auto-detection:** framework (react/vue/svelte/angular) and dev server port

### CLI Detector (`cli/detector.ts`)
- `detectFrameworks(workspace)`: reads package.json deps, matches patterns
- `detectDevServerPort(workspace)`: checks scripts for port flags → known framework defaults → port connection probes

### Toolbox UI (`toolbox/mount-toolbox.ts`) — 1172 lines
- Shadow DOM-encapsulated FAB + panel injected into any page
- Mounted via `data-toolbox-mounted` guard on `<html>`
- **Modes:** Simple / Advanced
- **Controls:** Record, Stop, Run, Pause, Step, Export, Assert, Scan, Save
- **Panels:** Sessions list (CRUD), replay progress bar, step detail (advanced), system log filterable by level
- **Assertion modal:** selector input, property dropdown, expected value
- **Session CRUD:** localStorage persistence, max 50 sessions, auto-migration of `__draft__` IDs

### Storage
- `recording-store.ts`: localStorage key `kazu-fira:sessions:v2`, max 50 sessions
- `storage.ts` (shell): `saveScript`, `loadAllScripts`, `deleteScript`, `exportScript`
- `storage-adapter.ts` (extension): bridges `chrome.storage.local` ↔ localStorage

---

## Utils (`packages/core/src/utils/`)

| File | Function | Description |
|------|----------|-------------|
| `dom.ts` | `getEventTargetElement(event)` | Returns `event.target as Element` |
| `dom.ts` | `isFormField(el)` | Type guard: `HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement` |
| `dom.ts` | `matchesAnySelector(el, selectors)` | Element vs CSS selector array |
| `nanoid.ts` | `nanoid(size=12)` | Custom: `crypto.getRandomValues`, 63-char alphabet, URL-safe |
| `timing.ts` | `sleep(ms)` | `Promise`-based `setTimeout` |
| `timing.ts` | `applySpeed(delay, speed)` | `delay / speed` for speed scaling |

---

## TypeScript Conventions

- **Strict mode** with: `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`
- **`verbatimModuleSyntax: true`** — must use `import type` for type-only imports
- Target: `ES2022`, Module: `ESNext`, Resolution: `bundler`
- Libraries: `ES2022`, `DOM`, `DOM.Iterable`
- `jsx: react-jsx` in extension workspace

---

## Key Design Decisions

1. **Selector priority cascade** with confidence scoring — multiple fallback strategies
2. **Input coalescing** — 1500ms debounce on same field merges rapid events
3. **Native value setter bypass** — `Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')` sidesteps React controlled-input interceptors
4. **Character-by-character typing** (`typeLikeHuman`) — 12ms interval, fires key events
5. **Dynamic ID detection** — skips auto-generated IDs (`:r\d`, `react-aria\d*`, `react-select-\d+-\w+`)
6. **Framework detection** in CLI — reads `package.json` dependencies
7. **IIFE build** for `<script>` tag usage — global `KazuFira` namespace
8. **Zero runtime dependencies** — only `kazu-fira` itself, no npm deps at runtime
9. **Dual data model** — raw `RecordedAction` (rich) + canonical `FormScriptStep` (normalized)
10. **Shadow DOM support** — both observing shadow roots (recording) and traversing them (replaying)
