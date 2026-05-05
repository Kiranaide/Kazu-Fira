import "../setup";
import { describe, expect, it } from "vitest";
import { createEmptyScript, validateScript } from "../../src/core/migrations";

describe("validateScript", () => {
  it("should accept valid v2 scripts", () => {
    const v2Script = {
      version: 2,
      id: "test-1",
      name: "Test",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      origin: "https://example.com",
      steps: [],
    };
    const result = validateScript(v2Script);
    expect(result.version).toBe(2);
    expect(result.id).toBe("test-1");
    expect(result.name).toBe("Test");
    expect(result.steps).toEqual([]);
  });

  it("should throw on invalid versions", () => {
    const invalid = { version: 99, name: "Invalid" };
    expect(() => validateScript(invalid)).toThrow("Unsupported script version");
  });

  it("should throw when no version provided", () => {
    const noVersion = { name: "No version" };
    expect(() => validateScript(noVersion)).toThrow("Unsupported script");
  });

  it("should preserve optional step metadata", () => {
    const script = {
      version: 2,
      id: "meta-1",
      name: "Metadata",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      origin: "https://example.com",
      steps: [
        {
          type: "input",
          selector: { kind: "id", value: "amount" },
          value: "5,000",
          timestamp: 1,
          metadata: {
            controlType: "currency",
            commitReason: "tab",
            normalizedValue: "5000",
            selectorConfidence: "high",
          },
        },
      ],
    };
    const result = validateScript(script);
    expect(result.steps[0]).toMatchObject({
      type: "input",
      metadata: {
        controlType: "currency",
        commitReason: "tab",
      },
    });
  });

  it("creates empty script with optional name", () => {
    const empty = createEmptyScript();
    expect(empty.version).toBe(2);
    expect(empty.steps).toEqual([]);
    expect(empty.name).toBe("Untitled recording");

    const named = createEmptyScript("Custom");
    expect(named.name).toBe("Custom");
  });

  it("throws on null input (toRecord fallback)", () => {
    expect(() => validateScript(null)).toThrow("Unsupported script");
  });

  it("throws on non-object inputs", () => {
    expect(() => validateScript(undefined)).toThrow("Unsupported script");
    expect(() => validateScript("string" as never)).toThrow("Unsupported script");
    expect(() => validateScript(42 as never)).toThrow("Unsupported script");
  });

  it("throws on version 1 scripts (must migrate first)", () => {
    expect(() => validateScript({ version: 1, name: "old", id: "x", steps: [] })).toThrow(
      "Unsupported script version",
    );
  });

  it("handles scripts with missing optional fields gracefully", () => {
    const result = validateScript({ version: 2, id: "no-optional", name: "Min", steps: [] });
    expect(result.version).toBe(2);
    expect(result.id).toBe("no-optional");
    expect(result.origin).toBe("");
  });

  it("accepts scripts with extra unknown fields", () => {
    const script = {
      version: 2,
      id: "extra-1",
      name: "Extra Fields",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      origin: "https://example.com",
      steps: [],
      extraField: "should-be-ignored",
      nested: { preserved: true },
    };
    const result = validateScript(script);
    expect(result.version).toBe(2);
    expect(result.id).toBe("extra-1");
  });

  it("accepts empty string values in optional fields", () => {
    const script = {
      version: 2,
      id: "empty-1",
      name: "",
      createdAt: 0,
      updatedAt: 0,
      origin: "",
      steps: [],
    };
    const result = validateScript(script);
    expect(result.name).toBe("");
    expect(result.origin).toBe("");
  });

  it("handles deeply nested step structures without throwing", () => {
    const script = {
      version: 2,
      id: "deep-1",
      name: "Deep Nesting",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      origin: "https://example.com",
      steps: [
        {
          type: "input",
          selector: { kind: "css", value: ".deep > .nested > [data-attr='val']" },
          value: "deep-value",
          timestamp: 0,
          metadata: {
            controlType: "text",
            normalizedValue: "deep-value",
            selectorConfidence: "high",
          },
        },
      ],
    };
    const result = validateScript(script);
    expect(result.steps).toHaveLength(1);
    if (result.steps[0]?.type === "input") {
      expect(result.steps[0].value).toBe("deep-value");
      expect(result.steps[0].selector.kind).toBe("css");
    }
  });

  it("createEmptyScript generates ID with script- prefix", () => {
    const result = createEmptyScript();
    expect(result.id).toMatch(/^script-\d+$/);
  });
});
