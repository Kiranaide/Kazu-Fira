import { createEmptyScript, csvParse } from "kazu-fira";

// Create a test script with variable placeholders
const script = createEmptyScript("Data-driven test");

script.steps = [
  { type: "input", selector: { kind: "id", value: "name" }, value: "{{name}}", timestamp: 0 },
  { type: "input", selector: { kind: "id", value: "email" }, value: "{{email}}", timestamp: 1 },
  { type: "select", selector: { kind: "id", value: "role" }, value: "{{role}}", timestamp: 2 },
];

// Sample CSV data
const csv = `name,email,role
Alice,alice@example.com,Developer
Bob,bob@example.com,QA
Charlie,charlie@example.com,Developer`;

const data = csvParse(csv);

// biome-ignore lint/suspicious/noConsole: example output
console.log(`Loaded ${data.length} data rows`);
for (const row of data) {
  // biome-ignore lint/suspicious/noConsole: example output
  console.log(`  Row: ${row.name} <${row.email}> — ${row.role}`);
}

// DataDrivenReplayer requires a browser environment.
// For Node.js, use the data set manually:
for (const row of data) {
  const resolvedSteps = script.steps.map((step) => {
    if ("value" in step) {
      return {
        ...step,
        value: step.value.replace(/\{\{(\w+)\}\}/g, (_, key: string) => row[key] ?? `{{${key}}}`),
      };
    }
    return step;
  });
  // biome-ignore lint/suspicious/noConsole: example output
  console.log(`\nResolved steps for ${row.name}:`);
  for (const step of resolvedSteps) {
    if ("value" in step) {
      // biome-ignore lint/suspicious/noConsole: example output
      console.log(`  ${step.type} → ${step.value}`);
    }
  }
}

// biome-ignore lint/suspicious/noConsole: example output
console.log("\nData-driven example complete.");
