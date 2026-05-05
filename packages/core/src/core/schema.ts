/** Current form script schema version. */
export const FORMSCRIPT_VERSION = 2 as const;

/**
 * Discriminated union of selector strategies for element resolution.
 *
 * - `id` — matches by element id
 * - `name` — matches by input name attribute
 * - `data` — matches by data-* attribute
 * - `aria` — matches by aria-label
 * - `css` — arbitrary CSS selector
 */
export type SelectorStrategy =
  | { kind: "id"; value: string }
  | { kind: "name"; value: string }
  | { kind: "data"; attr: string; value: string }
  | { kind: "aria"; value: string }
  | { kind: "css"; value: string };

export type ControlType =
  | "text"
  | "currency"
  | "native-select"
  | "react-select"
  | "datepicker"
  | "button"
  | "unknown";

export type CommitReason =
  | "input"
  | "change"
  | "blur"
  | "tab"
  | "enter"
  | "option-select"
  | "calendar-day"
  | "click"
  | "keyboard"
  | "unknown";

export type SelectorSource = "testid" | "role" | "label" | "placeholder" | "name" | "id" | "css";

export type SelectorConfidence = "high" | "medium" | "low";

/**
 * Fallback selectors for resilient element resolution.
 * Attempted in priority order when primary selector fails.
 */
export interface SelectorFallbacks {
  testId?: string;
  ariaRole?: string;
  ariaLabel?: string;
  labelText?: string;
  inputName?: string;
  inputType?: string;
  cssSelector?: string;
}

export interface StepMetadata {
  controlType?: ControlType;
  commitReason?: CommitReason;
  normalizedValue?: string;
  optionId?: string;
  optionLabel?: string;
  selectorSource?: SelectorSource;
  selectorConfidence?: SelectorConfidence;
}

export type AssertionType =
  | "visible"
  | "hidden"
  | "enabled"
  | "disabled"
  | "checked"
  | "unchecked"
  | "text"
  | "value"
  | "count"
  | "contains";

export type AssertionOperator = "equals" | "contains" | "matches" | "gt" | "gte" | "lt" | "lte";
export type AssertionProperty = "visible" | "value" | "text" | "checked";

/**
 * A step that asserts a condition about an element's state.
 */
export type AssertStep = {
  type: "assert";
  selector?: SelectorStrategy;
  assertion: AssertionType;
  property?: AssertionProperty;
  expected?: string | number;
  operator?: AssertionOperator;
  timestamp: number;
};

/**
 * Discriminated union of all possible script step types.
 *
 * - `input` — text entry on input/textarea elements
 * - `click` — mouse click on interactive elements
 * - `keyboard` — special key press (Enter, Tab, Escape)
 * - `select` — option selection on select elements
 * - `navigate` — page navigation (link, form, popstate)
 * - `wait` — pause for a duration
 * - `assert` — element state assertion
 */
export type FormScriptStep =
  | {
      type: "input";
      selector: SelectorStrategy;
      value: string;
      timestamp: number;
      metadata?: StepMetadata;
      fallbacks?: SelectorFallbacks;
    }
  | {
      type: "click";
      selector: SelectorStrategy;
      timestamp: number;
      metadata?: StepMetadata;
      fallbacks?: SelectorFallbacks;
    }
  | {
      type: "keyboard";
      selector: SelectorStrategy;
      key: string;
      timestamp: number;
      metadata?: StepMetadata;
      fallbacks?: SelectorFallbacks;
    }
  | {
      type: "select";
      selector: SelectorStrategy;
      value: string;
      timestamp: number;
      metadata?: StepMetadata;
      fallbacks?: SelectorFallbacks;
    }
  | {
      type: "navigate";
      url: string;
      timestamp: number;
      triggeredBy?: "link" | "form" | "script" | "popstate";
    }
  | {
      type: "wait";
      ms: number;
    }
  | AssertStep;

/** Timing data for a single script step execution. */
export interface StepTiming {
  stepIndex: number;
  type: FormScriptStep["type"];
  selector?: SelectorStrategy;
  startTime: number;
  endTime: number;
  durationMs: number;
}

/** Result of a single assertion step execution. */
export interface AssertionResult {
  stepIndex: number;
  assertion: AssertionType;
  selector?: SelectorStrategy;
  expected?: string | number;
  actual?: string | number;
  passed: boolean;
  error?: string;
}

/** Aggregate performance and assertion results from a replay run. */
export interface ReplayPerformanceResult {
  scriptId: string;
  scriptName: string;
  totalMs: number;
  totalDurationMs: number;
  timings: StepTiming[];
  stepTimings: StepTiming[];
  slowSteps: StepTiming[];
  startTime: number;
  endTime: number;
  stepsPerSecond: number;
  assertions: AssertionResult[];
}

/**
 * Schema for a recorded form interaction script.
 * Contains metadata and ordered steps for replay.
 */
export interface FormScript {
  version: typeof FORMSCRIPT_VERSION;
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  origin: string;
  steps: FormScriptStep[];
}
