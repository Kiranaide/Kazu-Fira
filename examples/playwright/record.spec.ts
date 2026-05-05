import { expect, test } from "@playwright/test";
import { createEmptyScript, exportToPlaywright } from "kazu-fira";

test("export to Playwright code", () => {
  const script = createEmptyScript("Login form");
  script.steps = [
    {
      type: "input",
      selector: { kind: "id", value: "email" },
      value: "test@example.com",
      timestamp: 0,
    },
    {
      type: "input",
      selector: { kind: "id", value: "password" },
      value: "s3cret",
      timestamp: 1,
    },
    {
      type: "click",
      selector: { kind: "css", value: "button[type='submit']" },
      timestamp: 2,
    },
  ];

  const code = exportToPlaywright(script);
  expect(code).toContain("page.fill");
  expect(code).toContain("test@example.com");
});
