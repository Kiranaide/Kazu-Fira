export interface ComponentEntry {
  name: string;
  kind: "class" | "function" | "type" | "interface" | "const" | "variable";
  description: string;
  category: "core" | "adapter" | "utility";
  source: string;
  example?: string;
  dependencies?: string[];
}

export const componentRegistry: ComponentEntry[] = [
  {
    name: "Recorder",
    kind: "class",
    description: "Records user interactions with form elements in the browser",
    category: "core",
    source: "src/core/recorder.ts",
    dependencies: ["FormScript", "FormScriptStep", "SelectorFallbacks"],
  },
  {
    name: "Replayer",
    kind: "class",
    description: "Replays recorded form interactions step by step",
    category: "core",
    source: "src/core/replayer.ts",
    dependencies: ["FormScript", "FormScriptStep", "ReplayOptions"],
  },
  {
    name: "DataDrivenReplayer",
    kind: "class",
    description: "Replays recorded scripts across multiple data rows",
    category: "core",
    source: "src/core/data-driven-replayer.ts",
    dependencies: ["Replayer", "FormScript"],
  },
  {
    name: "FormScript",
    kind: "interface",
    description: "Schema for a recorded form script with metadata and steps",
    category: "core",
    source: "src/core/schema.ts",
  },
  {
    name: "FormScriptStep",
    kind: "interface",
    description: "A single step in a form script (input, click, select, keyboard, assertion)",
    category: "core",
    source: "src/core/schema.ts",
  },
  {
    name: "SelectorFallbacks",
    kind: "interface",
    description: "Fallback selector strategies for resilient element resolution",
    category: "core",
    source: "src/core/schema.ts",
    dependencies: ["SelectorStrategy"],
  },
  {
    name: "serializeScript",
    kind: "function",
    description: "Serializes a FormScript to a portable JSON string",
    category: "core",
    source: "src/core/serializer.ts",
    dependencies: ["FormScript"],
  },
  {
    name: "deserializeScript",
    kind: "function",
    description: "Deserializes a JSON string back into a FormScript",
    category: "core",
    source: "src/core/serializer.ts",
    dependencies: ["FormScript"],
  },
  {
    name: "assertionEngine",
    kind: "function",
    description: "Evaluates assertions in script steps",
    category: "core",
    source: "src/core/assertion-engine.ts",
  },
  {
    name: "csvParse",
    kind: "function",
    description: "Parses CSV strings into typed records",
    category: "utility",
    source: "src/utils/csv-parse.ts",
  },
  {
    name: "BUILTIN_VARIABLES",
    kind: "const",
    description: "Built-in variable resolvers for dynamic values in scripts",
    category: "core",
    source: "src/core/variables.ts",
  },
  {
    name: "exportToPlaywright",
    kind: "function",
    description: "Exports a FormScript to Playwright test code",
    category: "adapter",
    source: "src/exporters/playwright.ts",
    dependencies: ["FormScript"],
  },
  {
    name: "exportToPuppeteer",
    kind: "function",
    description: "Exports a FormScript to Puppeteer script code",
    category: "adapter",
    source: "src/exporters/puppeteer.ts",
    dependencies: ["FormScript"],
  },
];
