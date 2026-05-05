import "../setup";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { FormScript } from "../../src/core/schema";
import { deserializeScript, serializeScript } from "../../src/core/serializer";

const selectorArb = fc.oneof(
  fc.record({ kind: fc.constant("id"), value: fc.string() }),
  fc.record({ kind: fc.constant("name"), value: fc.string() }),
  fc.record({ kind: fc.constant("data"), attr: fc.string(), value: fc.string() }),
  fc.record({ kind: fc.constant("aria"), value: fc.string() }),
  fc.record({ kind: fc.constant("css"), value: fc.string() }),
);

const stepArb = fc
  .oneof(
    fc.record({
      type: fc.constant("input"),
      selector: selectorArb,
      value: fc.string(),
      timestamp: fc.integer({ min: 0 }),
    }),
    fc.record({
      type: fc.constant("click"),
      selector: selectorArb,
      timestamp: fc.integer({ min: 0 }),
    }),
    fc.record({
      type: fc.constant("keyboard"),
      selector: selectorArb,
      key: fc.string(),
      timestamp: fc.integer({ min: 0 }),
    }),
    fc.record({
      type: fc.constant("select"),
      selector: selectorArb,
      value: fc.string(),
      timestamp: fc.integer({ min: 0 }),
    }),
    fc.record({
      type: fc.constant("navigate"),
      url: fc.string(),
      timestamp: fc.integer({ min: 0 }),
      triggeredBy: fc.oneof(
        fc.constant("link"),
        fc.constant("form"),
        fc.constant("script"),
        fc.constant("popstate"),
      ),
    }),
    fc.record({ type: fc.constant("wait"), ms: fc.nat() }),
    fc.record({
      type: fc.constant("assert"),
      assertion: fc.constantFrom(
        "visible",
        "hidden",
        "enabled",
        "disabled",
        "checked",
        "unchecked",
        "text",
        "value",
        "count",
        "contains",
      ),
      selector: fc.oneof(fc.constant(undefined), selectorArb),
      property: fc.oneof(
        fc.constant(undefined),
        fc.constantFrom("visible", "value", "text", "checked"),
      ),
      expected: fc.oneof(fc.constant(undefined), fc.string(), fc.nat()),
      operator: fc.oneof(
        fc.constant(undefined),
        fc.constantFrom("equals", "contains", "matches", "gt", "gte", "lt", "lte"),
      ),
      timestamp: fc.integer({ min: 0 }),
    }),
  )
  .map((s) => {
    for (const key of Object.keys(s)) {
      if ((s as Record<string, unknown>)[key] === undefined) {
        delete (s as Record<string, unknown>)[key];
      }
    }
    return s as never;
  });

const scriptArb = fc
  .record({
    version: fc.constant(2),
    id: fc.string(),
    name: fc.string(),
    createdAt: fc.integer({ min: 0 }),
    updatedAt: fc.integer({ min: 0 }),
    origin: fc.string(),
    steps: fc.array(stepArb),
  })
  .map((s) => s as FormScript);

describe("serializer property-based", () => {
  it("round-trips any valid FormScript", () => {
    fc.assert(
      fc.property(scriptArb, (raw) => {
        const serialized = serializeScript(raw);
        const deserialized = deserializeScript(serialized);
        expect(deserialized).toEqual(raw);
      }),
      { numRuns: 100 },
    );
  });

  it("serialized output is valid JSON", () => {
    fc.assert(
      fc.property(scriptArb, (raw) => {
        const serialized = serializeScript(raw);
        expect(() => JSON.parse(serialized)).not.toThrow();
      }),
      { numRuns: 50 },
    );
  });

  it("round-trips with many steps without data loss", () => {
    fc.assert(
      fc.property(fc.array(stepArb, { minLength: 0, maxLength: 50 }), (steps) => {
        const raw: FormScript = {
          version: 2,
          id: "prop-test",
          name: "Property Test",
          createdAt: 1000,
          updatedAt: 2000,
          origin: "https://example.com",
          steps: steps as never,
        };
        const deserialized = deserializeScript(serializeScript(raw));
        expect(deserialized).toEqual(raw);
      }),
      { numRuns: 50 },
    );
  });
});
