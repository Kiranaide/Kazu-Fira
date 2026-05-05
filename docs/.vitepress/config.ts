import { defineConfig } from "vitepress";

const ogTitle = "Kazu-Fira";
const ogDesc = "Framework-agnostic form recorder and replayer for browser automation.";
const ogImage = "/og-image.png";

export default defineConfig({
  title: "Kazu-Fira",
  description: ogDesc,
  base: "/ITSKAZU-FORM-FILLER-TS-PKG/",
  lastUpdated: true,
  cleanUrls: true,

  head: [
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    ["link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" }],
    [
      "link",
      {
        href: "https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&family=Geist:wght@400;500;600;700&display=swap",
        rel: "stylesheet",
      },
    ],
    ["meta", { property: "og:title", content: ogTitle }],
    ["meta", { property: "og:description", content: ogDesc }],
    ["meta", { property: "og:image", content: ogImage }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
  ],

  themeConfig: {
    logo: { src: "/logo.svg", alt: "Kazu-Fira" },

    nav: [
      { text: "Guide", link: "/guide/getting-started", activeMatch: "/guide/" },
      { text: "API", link: "/api/recorder", activeMatch: "/api/" },
      { text: "Examples", link: "/examples/vanilla", activeMatch: "/examples/" },
      {
        text: "v4.0.0",
        items: [
          { text: "Changelog", link: "https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/blob/main/packages/core/CHANGELOG.md" },
          { text: "Releases", link: "https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/releases" },
        ],
      },
    ],

    sidebar: {
      "/guide/": [
        { text: "Introduction", link: "/guide/getting-started" },
        { text: "Core Concepts", link: "/guide/concepts" },
        { text: "Plugin System", link: "/guide/plugins" },
        { text: "Data-Driven Testing", link: "/guide/data-driven" },
        { text: "Assertions", link: "/guide/assertions" },
        { text: "Script Migration (v1 → v2)", link: "/guide/migration" },
      ],
      "/api/": [
        { text: "Recorder", link: "/api/recorder" },
        { text: "Replayer", link: "/api/replayer" },
        { text: "Type Reference", link: "/api/types" },
      ],
      "/examples/": [
        { text: "Vanilla JS", link: "/examples/vanilla" },
        { text: "React", link: "/examples/react" },
        { text: "Vue", link: "/examples/vue" },
        { text: "Data-Driven", link: "/examples/data-driven" },
        { text: "Playwright", link: "/examples/playwright" },
        { text: "Puppeteer", link: "/examples/puppeteer" },
        { text: "JMeter", link: "/examples/jmeter" },
      ],
    },

    search: { provider: "local" },

    socialLinks: [
      { icon: "github", link: "https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG" },
    ],

    editLink: {
      pattern: "https://github.com/ItsKazu/ITSKAZU-FORM-FILLER-TS-PKG/edit/main/docs/:path",
      text: "Edit this page on GitHub",
    },

    footer: {
      message: "MIT License. Made by ItsKazu.",
      copyright: "Copyright © 2026 Kazu-Fira Contributors",
    },
  },
});
