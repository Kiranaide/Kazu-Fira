# Kazu-Fira (Filler)

[![npm version](https://img.shields.io/npm/v/kazu-fira)](https://www.npmjs.com/package/kazu-fira)
[![Docs](https://img.shields.io/badge/docs-vitepress-blue)](https://itskazu.github.io/ITSKAZU-FORM-FILLER-TS-PKG/)
[![CI](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/actions/workflows/release.yml/badge.svg)](https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/actions)
[![MIT license](https://img.shields.io/npm/l/kazu-fira)](LICENSE)
[![bundle size](https://img.shields.io/bundlephobia/minzip/kazu-fira)](https://bundlephobia.com/package/kazu-fira)

Framework-agnostic form recorder/replayer for browser apps.

**[Documentation](https://itskazu.github.io/ITSKAZU-FORM-FILLER-TS-PKG/) · [Getting Started](./docs/guide/getting-started.md) · [API Reference](./docs/api/recorder.md)**

## Why Kazu-Fira?

Testing forms is hard. Most solutions either require expensive enterprise tools, invasive injected scripts, or produce brittle tests that break on UI changes. Kazu-Fira records real user interactions as portable scripts you can replay, inspect, or migrate — no locked-in dependencies.

## Use cases

- **QA automation** — replay recorded flows to verify form behavior
- **Regression testing** — re-run critical form journeys on every release
- **Accessibility auditing** — replay scripts to test a11y tooling
- **Integration test helpers** — generate test data from real user flows
- **Form UX research** — compare real user flows across UI iterations

## Quick start

```bash
bun add kazu-fira
```

```ts
import { Recorder, Replayer } from "kazu-fira";

const recorder = new Recorder();
recorder.start();

// ...user interacts with form...

const script = recorder.stop();

const replayer = new Replayer({ script, highlight: true });
await replayer.play();
```

## Features

- **Record clicks, inputs, selects, keyboard** — full interaction capture
- **Resilient selectors** — fallback chain (testId → aria → label → name → CSS)
- **Dynamic variables** — `{{timestamp}}`, `{{uuid}}`, `{{randomInt(1,100)}}`, custom resolvers
- **Data-driven replay** — run one script against CSV/JSON data sets
- **Assertions** — verify form state during replay
- **Plugin system** — extend with lifecycle hooks
- **Export adapters** — Playwright, Puppeteer, JMeter
- **Tiny bundle** — ~15 kB raw, ~9 kB brotlied, tree-shakeable

## Workspaces

- `packages/core`: publishable library package (`kazu-fira`)
- `apps/ext`: internal Vite 8 + React 19 extension workspace
- root: shared tooling, Changesets, CI, and workspace orchestration

## Install dependencies

```bash
bun install
```

## Workspace commands

```bash
bun run build
bun run type-check
bun run test
bun run lint
bun run docs:dev          # Start documentation site
```

## Documentation

Full docs at [https://itskazu.github.io/ITSKAZU-FORM-FILLER-TS-PKG/](https://itskazu.github.io/ITSKAZU-FORM-FILLER-TS-PKG/).

- [Getting Started](./docs/guide/getting-started.md)
- [Core Concepts](./docs/guide/concepts.md)
- [Data-Driven Testing](./docs/guide/data-driven.md)
- [API Reference](./docs/api/recorder.md)

## Project layout

```text
packages/
  core/               # kazu-fira library
    src/
    tests/
apps/
  ext/                # Vite + React extension shell
docs/                 # VitePress documentation site
examples/
  vanilla/            # Vanilla JS example
  react/              # React 19 example
  vue/                # Vue 3 example
  data-driven/        # CSV data-driven example
  playwright/         # Playwright export example
  puppeteer/          # Puppeteer export example
  jmeter/             # JMeter export example
.github/
```

## Release

```bash
bun run release
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for version history.
