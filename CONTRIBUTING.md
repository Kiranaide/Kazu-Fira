# Contributing to Kazu-Fira

## Prerequisites

- Bun >= 1.2
- Node.js >= 20

## Setup

```bash
bun install
```

## Development

```bash
bun run build            # Build all workspaces
bun run test             # Run all tests
bun run type-check       # TypeScript validation
bun run lint             # Biome linting
bun run format           # Biome formatting
```

### Running a single workspace

```bash
bun run --filter kazu-fira test          # Core package only
bun run --filter kazu-fira test -- -t "recorder"  # Single test file
bun run --filter @itskazu/ext dev        # Extension dev server
```

### Documentation

```bash
bun run docs:dev          # Start docs dev server (localhost:5173)
bun run docs:build        # Build docs for production
bun run typedoc           # Regenerate API reference from TSDoc
```

### Examples

```bash
bun run dev:examples      # Run all example projects
cd examples/vanilla && bun run dev  # Single example
```

## Branch Naming

- `feat/*` — new features
- `fix/*` — bug fixes
- `chore/*` — maintenance tasks
- `docs/*` — documentation changes

## Pull Requests

1. Fork the repo
2. Create a branch from `main`
3. Make your changes
4. Add a Changeset: `bunx changeset` and follow prompts
5. Submit a PR

We squash-merge all PRs.

### PR Checklist

- [ ] Tests pass (`bun run test`)
- [ ] Type check passes (`bun run type-check`)
- [ ] Lint passes (`bun run lint`)
- [ ] **Public API changes include TSDoc comments**
- [ ] **Public API changes update the docs site** (run `bun run typedoc && bun run docs:build`)
- [ ] Changeset added for public API changes
- [ ] Examples updated if applicable

## Changesets

We use Changesets for versioning and changelog generation.

```bash
bunx changeset            # Interactive CLI — follow prompts
```

Choose version bump:
- **patch** — bug fixes, minor improvements, docs
- **minor** — new features, deprecations (backward-compatible)
- **major** — breaking changes

Changeset files are required for any public API change (including deprecations and removals).

## Documentation

- All public exports must have TSDoc (`/** */`) comments with `@example` blocks
- Guide pages live in `docs/guide/`
- API reference is auto-generated from TSDoc via `bun run typedoc`
- Example pages live in `docs/examples/`
- Run `bun run docs:dev` to preview changes locally

## Release

Only maintainers can release. Run from `main` with a clean git state:

```bash
bun run release
```

What it does: type-check → test → build → Changesets version → sync versions → commit → publish → push.

## Security

See [SECURITY.md](./SECURITY.md) for reporting vulnerabilities.
