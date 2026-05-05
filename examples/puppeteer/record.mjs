import { createEmptyScript, exportToPuppeteer } from "kazu-fira";

const script = createEmptyScript("Login form");
script.steps = [
  {
    type: "input",
    selector: { kind: "id", value: "email" },
    value: "test@example.com",
    timestamp: 0,
  },
  { type: "input", selector: { kind: "id", value: "password" }, value: "s3cret", timestamp: 1 },
  { type: "click", selector: { kind: "css", value: "button[type='submit']" }, timestamp: 2 },
];

const code = exportToPuppeteer(script);
// biome-ignore lint/suspicious/noConsole: example output
console.log("Generated Puppeteer code:");
// biome-ignore lint/suspicious/noConsole: example output
console.log(code);

/*
Usage with puppeteer:
import puppeteer from "puppeteer";
const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.goto("https://example.com/login");
// Execute generated code...
await browser.close();
*/
