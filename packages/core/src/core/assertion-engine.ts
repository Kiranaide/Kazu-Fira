import type { AssertionProperty, AssertStep, SelectorStrategy } from "./schema";
import { escapeRegex, selectorStrategyToQuery } from "./selector";

/**
 * Error thrown when an assertion step fails during replay.
 *
 * @example
 * ```ts
 * try { await replayer.play(); }
 * catch (e) { if (e instanceof AssertionError) { console.error(e.message); } }
 * ```
 */
export class AssertionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AssertionError";
  }
}

/**
 * Creates an assertion step for verifying element state during replay.
 *
 * @param selector - Selector strategy for the target element
 * @param property - Property to assert (value, text, visible, checked)
 * @param expected - Expected value for the property
 * @returns Configured AssertStep
 *
 * @example
 * ```ts
 * const step = createAssertStep("#email", { property: "value", expected: "test@example.com" });
 * script.steps.push(step);
 * ```
 */
export function createAssertStep(
  selector: SelectorStrategy,
  property: AssertionProperty,
  expected?: string | boolean,
): AssertStep {
  const assertion =
    property === "checked"
      ? expected
        ? "checked"
        : "unchecked"
      : property === "text"
        ? "text"
        : property === "value"
          ? "value"
          : expected
            ? "visible"
            : "hidden";
  const step: AssertStep = {
    type: "assert",
    selector,
    property,
    assertion,
    timestamp: Date.now(),
  };
  if (expected !== undefined) {
    step.expected = typeof expected === "boolean" ? String(expected) : expected;
  }
  return step;
}

export function countElements(selector?: SelectorStrategy): number {
  if (!selector) return 1;
  const query = selectorStrategyToQuery(selector);
  return document.querySelectorAll(query).length;
}

export async function executeAssertion(
  step: AssertStep,
  resolveElement: (selector: SelectorStrategy) => Promise<Element | null>,
): Promise<boolean> {
  if (!step.selector) return true;

  const el = await resolveElement(step.selector);
  if (!el) return false;

  const htmlEl = el as HTMLElement;

  switch (step.assertion) {
    case "visible":
      return htmlEl.offsetParent !== null;
    case "hidden":
      return htmlEl.offsetParent === null;
    case "enabled":
      return !htmlEl.hasAttribute("disabled");
    case "disabled":
      return htmlEl.hasAttribute("disabled");
    case "checked":
      return el instanceof HTMLInputElement && el.checked;
    case "unchecked":
      return el instanceof HTMLInputElement && !el.checked;
    case "text": {
      const actual = el.textContent?.trim() ?? "";
      if (step.operator === "contains") {
        return actual.includes((step.expected as string) ?? "");
      }
      if (step.operator === "matches") {
        return new RegExp(escapeRegex((step.expected as string) ?? "")).test(actual);
      }
      return actual === step.expected;
    }
    case "value": {
      const actual = (el as HTMLInputElement | HTMLSelectElement).value ?? "";
      if (step.operator === "contains") {
        return actual.includes((step.expected as string) ?? "");
      }
      return actual === step.expected;
    }
    case "count": {
      const expected = (step.expected as number) ?? 0;
      const actual = countElements(step.selector);
      if (step.operator === "gt") return actual > expected;
      if (step.operator === "gte") return actual >= expected;
      if (step.operator === "lt") return actual < expected;
      if (step.operator === "lte") return actual <= expected;
      return actual === expected;
    }
    case "contains": {
      const text = el.textContent?.trim() ?? "";
      return text.includes((step.expected as string) ?? "");
    }
    default:
      return true;
  }
}

export function buildAssertionErrorMessage(step: AssertStep, index: number): string {
  const target = step.selector ? selectorStrategyToQuery(step.selector) : "<unknown-selector>";
  const expectedText = step.expected !== undefined ? ` expected=${String(step.expected)}` : "";
  return `Assert failed: ${target} ${step.assertion}${expectedText} at step ${index}`;
}
