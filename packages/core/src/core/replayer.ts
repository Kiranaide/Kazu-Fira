import { cssEscape } from "../utils/dom";
import { sleep } from "../utils/timing";
import { AssertionError, buildAssertionErrorMessage, executeAssertion } from "./assertion-engine";
import { selectDatePickerDay, setDatePickerInputValue, toDisplayDate } from "./datepicker-replay";
import { focusElement, isElementVisible, waitForElement } from "./replayer-utils";
import type {
  AssertionResult,
  AssertStep,
  FormScript,
  FormScriptStep,
  ReplayPerformanceResult,
  SelectorFallbacks,
  SelectorStrategy,
  StepTiming,
} from "./schema";
import { normalizeScriptInput as normalizeReplayScriptInput } from "./script-normalizer";
import {
  iterateFallbackSelectors,
  resolveByFormSelectorStrategy,
  selectorStrategyToQuery,
} from "./selector";
import type { ReplayOptions, SelectorTypePriority } from "./types";
import { setInputValue } from "./typing-simulator";
import { resolveValue } from "./variables";

/** Current state of the Replayer lifecycle. */
export type ReplayerState = "idle" | "playing" | "paused" | "stopped" | "done";

type ReplayerEventName =
  | "step"
  | "step:before"
  | "step:after"
  | "pause"
  | "resume"
  | "done"
  | "breakpoint";

type StepEventPayload = { name: "step"; step: FormScriptStep; index: number };
type StepBeforePayload = {
  name: "step:before";
  step: FormScriptStep;
  index: number;
  startTime: number;
};
type StepAfterPayload = {
  name: "step:after";
  step: FormScriptStep;
  index: number;
  durationMs: number;
  success: boolean;
};
type PausePayload = { name: "pause"; index: number };
type ResumePayload = { name: "resume"; index: number };
type DonePayload = { name: "done"; status: "success" | "error" };
type BreakpointPayload = { name: "breakpoint"; index: number; step: FormScriptStep };

type ReplayerEventPayload =
  | StepEventPayload
  | StepBeforePayload
  | StepAfterPayload
  | PausePayload
  | ResumePayload
  | DonePayload
  | BreakpointPayload;

type ReplayerListener = (payload: ReplayerEventPayload) => void;

export { AssertionError, createAssertStep } from "./assertion-engine";

const DEFAULT_SELECTOR_TYPES: SelectorTypePriority[] = ["testid", "aria", "label", "name", "css"];

/**
 * Replays a recorded FormScript step by step in the browser.
 *
 * Supports variable resolution, configurable selector priority,
 * pause/resume, breakpoints, and granular step events.
 *
 * @example
 * ```ts
 * const replayer = new Replayer({ script });
 * replayer.on("step:after", (p) => console.log(p));
 * await replayer.play();
 * ```
 */
export class Replayer {
  private options: ReplayOptions;
  private currentState: ReplayerState = "idle";
  private currentStepIndex = 0;
  private aborted = false;
  private breakpoints: Set<number> = new Set();
  private pausedPromiseResolve: ((value: undefined) => void) | null = null;
  private timings: StepTiming[] = [];
  private assertionResults: AssertionResult[] = [];
  private _speedMultiplier: number;
  private listeners: Map<ReplayerEventName, Set<ReplayerListener>> = new Map();
  private selectorTypes: SelectorTypePriority[];

  constructor(options: ReplayOptions) {
    this.options = options;
    this._speedMultiplier = options.speedMultiplier ?? 1;
    this.selectorTypes = options.selectorTypes ?? DEFAULT_SELECTOR_TYPES;
  }

  get speedMultiplier(): number {
    return this._speedMultiplier;
  }

  set speedMultiplier(value: number) {
    this._speedMultiplier = Math.max(0.1, Math.min(10, value));
  }

  get state(): ReplayerState {
    return this.currentState;
  }

  async play(params?: { speed?: number }): Promise<ReplayPerformanceResult> {
    const startTime = performance.now();
    this.currentState = "playing";
    this.aborted = false;
    this.timings = [];
    this.assertionResults = [];
    if (params?.speed) {
      this.speedMultiplier = params.speed;
    }

    const script = normalizeReplayScriptInput(this.options.script);
    this.options.hooks?.onReplayStart?.(script);

    let status: "success" | "error" = "success";
    const speedMultiplier = this._speedMultiplier;

    try {
      let shouldContinue = true;
      for (const [index, step] of script.steps.entries()) {
        if (!shouldContinue) break;
        if (this.currentState === "stopped") break;

        this.currentStepIndex = index;
        const stepStart = performance.now();

        let localState: ReplayerState = this.currentState;
        while ((localState as string) === "paused") {
          await new Promise<void>((resolve) => {
            this.pausedPromiseResolve = resolve;
          });
          localState = this.currentState;
        }

        if ((this.currentState as string) === "stopped") {
          shouldContinue = false;
          break;
        }

        if (this.aborted) break;

        if (this.breakpoints.has(index) && (this.currentState as string) === "playing") {
          this.emit("breakpoint", { name: "breakpoint", index, step });
          await this.pause();
          continue;
        }

        if (step.type === "wait") {
          if (step.ms > 0 && speedMultiplier > 0) {
            await sleep(step.ms / speedMultiplier);
          }
          this.recordTiming(index, step, stepStart);
          this.emit("step", { name: "step", step, index });
          continue;
        }

        const shouldProceed = (await this.options.onBeforeAction?.(step)) ?? true;
        if (!shouldProceed) {
          this.recordTiming(index, step, stepStart);
          this.emit("step", { name: "step", step, index });
          continue;
        }

        if (step.type === "navigate") {
          this.emit("step:before", { name: "step:before", step, index, startTime: stepStart });
          this.recordTiming(index, step, stepStart);
          this.emit("step:after", {
            name: "step:after",
            step,
            index,
            durationMs: performance.now() - stepStart,
            success: true,
          });
          this.emit("step", { name: "step", step, index });
          continue;
        }

        if (step.type === "assert") {
          this.emit("step:before", { name: "step:before", step, index, startTime: stepStart });
          const assertSuccess = await this.executeAssertion(step);
          const stepEnd = performance.now();
          const assertResult: AssertionResult = {
            stepIndex: index,
            assertion: step.assertion,
            passed: assertSuccess,
          };
          if (step.expected !== undefined) {
            assertResult.expected = step.expected;
          }
          if (step.selector) {
            assertResult.selector = step.selector;
          }
          if (!assertSuccess) {
            assertResult.error = buildAssertionErrorMessage(step, index);
          }
          this.assertionResults.push(assertResult);
          this.recordTiming(index, step, stepStart);
          this.emit("step:after", {
            name: "step:after",
            step,
            index,
            durationMs: stepEnd - stepStart,
            success: assertSuccess,
          });
          this.emit("step", { name: "step", step, index });
          if (!assertSuccess) {
            status = "error";
            const err = new AssertionError(buildAssertionErrorMessage(step, index));
            this.options.hooks?.onError?.(err, "replay");
            const resolution = await this.onErrorHandler(step, err);
            if (resolution === "abort") {
              this.aborted = true;
              this.currentState = "stopped";
            }
          }
          continue;
        }

        const selector = "selector" in step ? step.selector : undefined;
        if (!selector) continue;

        const confidence = step.metadata?.selectorConfidence;
        const fallbacks = "fallbacks" in step ? step.fallbacks : undefined;
        this.emit("step:before", { name: "step:before", step, index, startTime: stepStart });
        const el = await this.resolveElementWithRetry(selector, confidence, fallbacks);
        if (!el) {
          status = "error";
          const err = new Error(buildMissingElementMessage(step));
          this.options.hooks?.onError?.(err, "replay");
          const resolution = await this.onErrorHandler(step, err);
          if (resolution === "abort") {
            this.aborted = true;
            this.currentState = "stopped";
          }
          const stepEnd = performance.now();
          this.recordTiming(index, step, stepStart);
          this.emit("step:after", {
            name: "step:after",
            step,
            index,
            durationMs: stepEnd - stepStart,
            success: false,
          });
          this.emit("step", { name: "step", step, index });
          continue;
        }

        if (this.options.highlight) {
          this.options.highlightElement?.(el);
        }

        try {
          const resolvedStep = this.resolveStepValues(step);
          await executeStep(resolvedStep, el);
        } catch (error) {
          status = "error";
          this.options.hooks?.onError?.(error as Error, "replay");
          const resolution = await this.onErrorHandler(step, error as Error);
          if (resolution === "abort") {
            this.aborted = true;
            this.currentState = "stopped";
          }
        }

        const stepEnd = performance.now();
        this.recordTiming(index, step, stepStart);
        this.emit("step:after", {
          name: "step:after",
          step,
          index,
          durationMs: stepEnd - stepStart,
          success: status === "success",
        });
        this.emit("step", { name: "step", step, index });
        this.options.onAfterAction?.(step, el);
        this.options.hooks?.onReplayStep?.(step, index);
      }
    } finally {
      if (this.currentState !== "stopped") {
        this.currentState = "done";
      }
      this.options.hooks?.onReplayEnd?.(script, status);
      this.emit("done", { name: "done", status });
    }

    const endTime = performance.now();
    const totalDurationMs = endTime - startTime;
    const slowThreshold = this.options.slowThreshold ?? 500;
    const slowSteps = this.timings.filter((timing) => timing.durationMs > slowThreshold);
    return {
      scriptId: script.id,
      scriptName: script.name,
      totalMs: totalDurationMs,
      totalDurationMs,
      timings: this.timings,
      stepTimings: this.timings,
      slowSteps,
      startTime,
      endTime,
      stepsPerSecond: this.timings.length / (totalDurationMs / 1000),
      assertions: this.assertionResults,
    };
  }

  skipToStep(n: number): void {
    if (n < 0) return;
    const script = normalizeReplayScriptInput(this.options.script);
    if (n >= script.steps.length) return;
    this.currentStepIndex = n;
  }

  private resolveStepValues(step: FormScriptStep): FormScriptStep {
    const ctx = this.options.context;
    if (!ctx?.variables) return step;
    const vars = ctx.variables;

    if ("value" in step && typeof step.value === "string" && step.value.includes("{{")) {
      return {
        ...step,
        value: resolveValue(step.value, vars),
      };
    }
    return step;
  }

  private recordTiming(index: number, step: FormScriptStep, startTime: number): void {
    const endTime = performance.now();
    const timing: StepTiming = {
      stepIndex: index,
      type: step.type,
      startTime,
      endTime,
      durationMs: endTime - startTime,
    };
    if ("selector" in step && step.selector) {
      timing.selector = step.selector;
    }
    this.timings.push(timing);
  }

  private async executeAssertion(step: AssertStep): Promise<boolean> {
    return executeAssertion(step, (s) => this.resolveElementWithRetry(s));
  }

  async pause(): Promise<void> {
    if (this.currentState !== "playing") return;
    this.currentState = "paused";
    this.emit("pause", { name: "pause", index: this.currentStepIndex });
    return new Promise((resolve) => {
      this.pausedPromiseResolve = resolve;
    });
  }

  resume(): void {
    if (this.currentState !== "paused") return;
    this.currentState = "playing";
    this.emit("resume", { name: "resume", index: this.currentStepIndex });
    this.pausedPromiseResolve?.(undefined);
  }

  async stepForward(): Promise<void> {
    if (this.currentState !== "paused" && this.currentState !== "idle") return;

    const script = normalizeReplayScriptInput(this.options.script);
    const step = script.steps[this.currentStepIndex];
    if (!step || step.type === "assert") {
      this.currentStepIndex++;
      return;
    }

    if (step.type !== "wait" && step.type !== "navigate" && "selector" in step) {
      const fallbacks = "fallbacks" in step ? step.fallbacks : undefined;
      const el = await this.resolveElementWithRetry(step.selector, undefined, fallbacks);
      if (el) {
        const resolvedStep = this.resolveStepValues(step);
        await executeStep(resolvedStep, el);
        if (this.options.highlight) {
          this.options.highlightElement?.(el);
        }
      }
    }
    this.currentStepIndex++;
  }

  stop(): void {
    this.currentState = "stopped";
    this.aborted = true;
    this.pausedPromiseResolve?.(undefined);
  }

  abort(): void {
    this.stop();
  }

  addBreakpoint(stepIndex: number): void {
    this.breakpoints.add(stepIndex);
  }

  removeBreakpoint(stepIndex: number): void {
    this.breakpoints.delete(stepIndex);
  }

  getBreakpoints(): number[] {
    return Array.from(this.breakpoints);
  }

  clearBreakpoints(): void {
    this.breakpoints.clear();
  }

  getCurrentStepIndex(): number {
    return this.currentStepIndex;
  }

  on(eventName: ReplayerEventName, listener: ReplayerListener): () => void {
    const listeners = this.listeners.get(eventName) ?? new Set();
    listeners.add(listener);
    this.listeners.set(eventName, listeners);
    return () => {
      listeners.delete(listener);
    };
  }

  off(eventName: ReplayerEventName, listener: ReplayerListener): void {
    this.listeners.get(eventName)?.delete(listener);
  }

  private async onErrorHandler(step: FormScriptStep, error: Error): Promise<"skip" | "abort"> {
    if (!this.options.onError) return "skip";
    return this.options.onError(step, error);
  }

  private emit(eventName: ReplayerEventName, payload: ReplayerEventPayload): void {
    this.listeners.get(eventName)?.forEach((listener) => {
      listener(payload);
    });
  }

  private async resolveElementWithRetry(
    selector: SelectorStrategy,
    confidence?: "high" | "medium" | "low",
    fallbacks?: SelectorFallbacks,
  ): Promise<Element | null> {
    const timeoutMs = confidence === "low" ? 2800 : confidence === "medium" ? 1800 : 1200;
    const intervalMs = 120;
    const start = Date.now();

    while (Date.now() - start <= timeoutMs) {
      if (this.aborted || this.currentState === "stopped") return null;

      const found = resolveByFormSelectorStrategy(selector);
      if (found) return found;

      if (fallbacks) {
        for (const query of iterateFallbackSelectors(fallbacks)) {
          try {
            const fb = document.querySelector(query);
            if (fb instanceof Element) return fb;
          } catch {}
        }
      }

      await sleep(intervalMs);
    }

    const lastTry = resolveByFormSelectorStrategy(selector);
    if (lastTry) return lastTry;

    if (fallbacks) {
      for (const query of iterateFallbackSelectors(fallbacks)) {
        try {
          const fb = document.querySelector(query);
          if (fb instanceof Element) return fb;
        } catch {}
      }
    }

    return null;
  }
}

async function executeStep(step: FormScriptStep, el: Element): Promise<void> {
  const maybeScrollable = el as HTMLElement & {
    scrollIntoView?: (options?: ScrollIntoViewOptions) => void;
  };
  maybeScrollable.scrollIntoView?.({ block: "nearest", behavior: "smooth" });

  if (step.type === "input") {
    if (step.metadata?.controlType === "datepicker" && step.metadata.optionLabel) {
      await selectDatePickerDay(el, step.metadata.optionLabel, step.metadata.normalizedValue);
      return;
    }
    if (step.metadata?.controlType === "datepicker") {
      const value = step.value || toDisplayDate(step.metadata.normalizedValue) || "";
      await setDatePickerInputValue(el, value);
      return;
    }
    await setInputValue(el as HTMLInputElement | HTMLTextAreaElement, step.value, step.metadata);
    return;
  }
  if (step.type === "select") {
    if (step.metadata?.controlType === "react-select") {
      await selectReactSelectOption(el, step);
      return;
    }
    const select = el as HTMLSelectElement;
    if (select.multiple && step.value.includes("||")) {
      const chosen = new Set(step.value.split("||"));
      for (const option of Array.from(select.options)) {
        option.selected = chosen.has(option.value);
      }
    } else {
      select.value = step.value;
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }
  if (step.type === "click") {
    if (el instanceof HTMLFormElement) {
      el.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      return;
    }
    const control = findReactSelectControl(el);
    if (control) {
      control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    }
    (el as HTMLElement).click();
    return;
  }
  if (step.type === "keyboard") {
    (el as HTMLElement).dispatchEvent(
      new KeyboardEvent("keydown", {
        key: step.key,
        bubbles: true,
      }),
    );
  }
}

async function selectReactSelectOption(
  el: Element,
  step: Extract<FormScriptStep, { type: "select" }>,
): Promise<void> {
  const input = resolveReactSelectInput(el);
  await ensureReactSelectMenuOpen(el, input);
  if (input) {
    focusElement(input);
  }
  const beforeValue = input?.value ?? "";

  const option = await waitForElement(
    () =>
      findReactSelectOption(input, {
        label: step.metadata?.optionLabel,
        optionId: step.metadata?.optionId,
        fallbackLabel: step.value,
      }),
    1400,
    50,
  );
  if (!option) {
    const label = step.metadata?.optionLabel ?? step.value;
    throw new Error(`React-select option not found: ${label}`);
  }

  option.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  option.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
  option.click();

  if (input) {
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    const expected = step.value;
    const afterValue = input.value ?? "";
    if (expected && (afterValue === beforeValue || afterValue === "")) {
      const prototype = window.HTMLInputElement.prototype;
      const nativeValueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
      nativeValueSetter?.call(input, expected);
      if (input.value !== expected) input.value = expected;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
}

function resolveReactSelectInput(el: Element): HTMLInputElement | null {
  if (el instanceof HTMLInputElement) {
    return el;
  }
  const control = findReactSelectControl(el);
  if (!control) {
    return null;
  }
  const input = control.querySelector(
    "input[role='combobox'][id^='react-select-'], input[id^='react-select-'][type='text']",
  );
  return input instanceof HTMLInputElement ? input : null;
}

function findReactSelectOptionByLabel(
  label: string | undefined,
  root: ParentNode = document,
): HTMLElement | null {
  if (!label) {
    return null;
  }
  const normalized = normalizeOptionLabel(label);
  if (!normalized) {
    return null;
  }
  const options = Array.from(root.querySelectorAll("[role='option']"));
  const exactMatch = options.find(
    (option) => normalizeOptionLabel(option.textContent) === normalized,
  );
  if (exactMatch instanceof HTMLElement && isElementVisible(exactMatch)) {
    return exactMatch;
  }

  const containsMatch = options.find((option) => {
    const optionText = normalizeOptionLabel(option.textContent);
    return optionText.includes(normalized) || normalized.includes(optionText);
  });
  const match = containsMatch;
  return match instanceof HTMLElement && isElementVisible(match) ? match : null;
}

function normalizeOptionLabel(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

function findReactSelectOptionById(
  optionId: string | undefined,
  root: ParentNode = document,
): HTMLElement | null {
  if (!optionId) {
    return null;
  }
  const escaped = cssEscape(optionId);
  const option = root.querySelector(
    `[role='option'][data-value="${escaped}"], [role='option'][data-id="${escaped}"], [data-value="${escaped}"], [data-id="${escaped}"]`,
  );
  return option instanceof HTMLElement && isElementVisible(option) ? option : null;
}

async function ensureReactSelectMenuOpen(
  el: Element,
  input: HTMLInputElement | null,
): Promise<void> {
  const trigger = input ?? (el as HTMLElement);
  if (input?.getAttribute("aria-expanded") === "true") {
    return;
  }

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const control = findReactSelectControl(el);
    if (control) {
      control.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
    }
    trigger.click();
    await sleep(45);
    if (input?.getAttribute("aria-expanded") === "true" || findReactSelectListbox(input)) {
      return;
    }
  }
}

function findReactSelectOption(
  input: HTMLInputElement | null,
  targets: {
    label: string | undefined;
    optionId: string | undefined;
    fallbackLabel: string | undefined;
  },
): HTMLElement | null {
  const listbox = findReactSelectListbox(input);
  if (listbox) {
    return (
      findReactSelectOptionByLabel(targets.label, listbox) ??
      findReactSelectOptionById(targets.optionId, listbox) ??
      findReactSelectOptionByLabel(targets.fallbackLabel, listbox)
    );
  }

  return (
    findReactSelectOptionByLabel(targets.label) ??
    findReactSelectOptionById(targets.optionId) ??
    findReactSelectOptionByLabel(targets.fallbackLabel)
  );
}

function findReactSelectListbox(input: HTMLInputElement | null): HTMLElement | null {
  const controlsId = input?.getAttribute("aria-controls");
  if (controlsId) {
    const fromAriaControls = document.getElementById(controlsId);
    if (fromAriaControls instanceof HTMLElement) {
      return fromAriaControls;
    }
  }
  const visibleListbox = Array.from(document.querySelectorAll("[role='listbox']")).find((node) =>
    isElementVisible(node as HTMLElement),
  );
  return visibleListbox instanceof HTMLElement ? visibleListbox : null;
}

/**
 * Normalizes raw script input into a validated FormScript.
 *
 * @param raw - Raw script object or ReplayOptions.script
 * @returns Validated FormScript
 *
 * @example
 * ```ts
 * const script = normalizeScriptInput({ version: 2, metadata: {}, steps: [...] });
 * ```
 */
export function normalizeScriptInput(raw: ReplayOptions["script"]): FormScript {
  return normalizeReplayScriptInput(raw);
}

function findReactSelectControl(el: Element): HTMLElement | null {
  const candidate = el.closest("div[class*='-control']");
  return candidate instanceof HTMLElement ? candidate : null;
}

function buildMissingElementMessage(
  step: Extract<FormScriptStep, { type: "input" | "click" | "keyboard" | "select" }>,
): string {
  const selector = "selector" in step ? step.selector : null;
  if (!selector) return "Element not found";
  const query = selectorStrategyToQuery(selector);
  const reactSelectHint = describeReactSelectLookup(selector);
  const combobox = document.querySelector("input[role='combobox'][id^='react-select-']");
  const comboboxState =
    combobox instanceof HTMLInputElement
      ? `open=${combobox.getAttribute("aria-expanded") ?? "unknown"}, active=${combobox.getAttribute("aria-activedescendant") ?? ""}`
      : "no-combobox";
  const hint = reactSelectHint ? `, ${reactSelectHint}` : "";
  return `Element not found (query="${query}"${hint}, ${comboboxState})`;
}

function describeReactSelectLookup(selector: SelectorStrategy): string {
  if (selector.kind !== "id" || !selector.value.startsWith("react-select-")) {
    return "";
  }

  const suffix = getReactSelectStableSuffix(selector.value);
  if (!suffix) {
    return "";
  }
  const fallbackMatches = document.querySelectorAll(`[id$="${suffix}"]`).length;
  return `fallback="[id$='${suffix}']" matches=${fallbackMatches}`;
}

function getReactSelectStableSuffix(id: string): string | null {
  const match = id.match(/^react-select-\d+-(input|listbox|option-\d+|value)$/);
  if (!match) {
    return null;
  }
  return `-${match[1]}`;
}
