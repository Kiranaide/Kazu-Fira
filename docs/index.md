---
layout: home

hero:
  name: Kazu-Fira
  text: Record. Replay. Automate.
  tagline: Framework-agnostic form recorder and replayer for browser automation. Capture user interactions, replay with dynamic data, export to any framework.
  image:
    src: /logo.svg
    alt: Kazu-Fira
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: View on GitHub
      link: https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG

features:
  - title: Record Everything
    details: Capture clicks, inputs, selects, keyboard events. Resilient selectors with fallback chain ensure reliable replay.
    icon: 🎯
  - title: Replay Anywhere
    details: Run scripts in browser, Node.js, or CI. Data-driven replay with CSV, JSON, or any iterable source.
    icon: ▶️
  - title: Assert & Verify
    details: Assert form state, field values, visibility. Rich assertion results with actual vs expected.
    icon: ✅
  - title: Framework Agnostic
    details: Works with React, Vue, Svelte, vanilla JS. Export to Playwright, Puppeteer, JMeter.
    icon: 🔌
  - title: Dynamic Variables
    details: Runtime variable resolution with built-in timestamp, UUID, random values. Extend with custom resolvers.
    icon: ⚡
  - title: Tiny Bundle
    details: ~15 kB raw, ~9 kB brotlied. Tree-shakeable ESM + CJS + IIFE. Zero runtime dependencies.
    icon: 📦
---

<div style="text-align: center; margin-top: 3rem; padding: 2rem; border-top: 1px solid var(--color-border);">
  <p style="color: var(--color-text-muted); font-size: 0.875rem;">
    MIT License · Built with TypeScript · Powered by Bun
  </p>
</div>
