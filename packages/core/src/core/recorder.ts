import { getEventTargetElement, isFormField, matchesAnySelector } from "../utils/dom";
import { nanoid } from "../utils/nanoid";
import {
  buildDatepickerCommitMetadata,
  inferDatepickerValueFromOpenPicker,
  isReactDatePickerInput,
  isReactDatePickerInputLike,
  isReactDatePickerMonthOrYearSelect,
  parseReactDatepickerAriaLabel,
} from "./datepicker-detector";
import {
  getCoalesceInputActionIndex,
  getLastInputStepIndex,
  mergeInputActionAt,
  mergeInputStepAt,
} from "./input-coalescer";
import { isOptionOwnedByReactSelectInput, isReactSelectInput } from "./react-select-detector";
import {
  FORMSCRIPT_VERSION,
  type FormScript,
  type FormScriptStep,
  type StepMetadata,
} from "./schema";
import { buildSelectorFallbacks, extractSelectors, toFormSelectorStrategy } from "./selector";
import type { RecordedAction, RecordedScript, RecorderOptions } from "./types";

function mapRecordedTypeToStep(
  type: RecordedAction["type"],
  selector: ReturnType<typeof toFormSelectorStrategy>,
  value: string | boolean | string[] | undefined,
  timestamp: number,
  metadata?: StepMetadata,
): FormScriptStep | null {
  if (type === "input" || type === "change") {
    const step: FormScriptStep = {
      type: "input",
      selector,
      value: typeof value === "string" ? value : "",
      timestamp,
    };
    if (metadata) {
      step.metadata = metadata;
    }
    return step;
  }
  if (type === "select") {
    const step: FormScriptStep = {
      type: "select",
      selector,
      value: Array.isArray(value) ? (value[0] ?? "") : String(value ?? ""),
      timestamp,
    };
    if (metadata) {
      step.metadata = metadata;
    }
    return step;
  }
  if (type === "click" || type === "submit") {
    const step: FormScriptStep = {
      type: "click",
      selector,
      timestamp,
    };
    if (metadata) {
      step.metadata = metadata;
    }
    return step;
  }
  if (type === "keyboard") {
    const step: FormScriptStep = {
      type: "keyboard",
      selector,
      key: typeof value === "string" ? value : "",
      timestamp,
    };
    if (metadata) {
      step.metadata = metadata;
    }
    return step;
  }
  return null;
}

function createRecordedAction(
  type: RecordedAction["type"],
  selector: RecordedAction["selector"],
  value: string | boolean | string[] | undefined,
  timestamp: number,
  delay: number,
): RecordedAction {
  return {
    id: nanoid(),
    type,
    selector,
    value,
    timestamp,
    delay,
  };
}

/** Current recording status snapshot. */
export interface RecorderState {
  isRecording: boolean;
  stepCount: number;
}

/**
 * Records user interactions with form elements in the browser.
 *
 * Captures clicks, text input, select changes, keyboard events,
 * and navigation. Stores fallback selectors for resilient replay.
 *
 * @example
 * ```ts
 * const recorder = new Recorder();
 * recorder.start();
 * // user interacts with the form...
 * const script = recorder.stop();
 * ```
 */
export class Recorder {
  private steps: FormScriptStep[] = [];
  private actions: RecordedAction[] = [];
  private startTime = 0;
  private lastActionTime = 0;
  private options: RecorderOptions;
  private controllers: AbortController[] = [];
  private stopWatchingShadowRoots: (() => void) | undefined;
  private lastKeyboardEvent: { selectorValue: string; key: string; timestamp: number } | undefined =
    undefined;
  private lastReactSelectInput: HTMLInputElement | null = null;
  private activeDatepickerInput: HTMLInputElement | null = null;
  private state: RecorderState = { isRecording: false, stepCount: 0 };

  constructor(options: RecorderOptions = {}) {
    this.options = { ...options, hooks: { ...(options.hooks ?? {}) } };
  }

  getState(): RecorderState {
    return { ...this.state, stepCount: this.steps.length };
  }

  start(): void {
    this.steps = [];
    this.actions = [];
    this.startTime = performance.now();
    this.lastActionTime = this.startTime;
    this.state = { isRecording: true, stepCount: 0 };

    const root = this.options.root ?? document.body;
    this.attachListeners(root);
    this.attachNavigationListeners();
    this.options.hooks?.onRecordStart?.();

    this.stopWatchingShadowRoots = this.options.observeShadowRoots?.((shadowRoot) => {
      this.attachListeners(shadowRoot);
    });
  }

  stop(): RecordedScript {
    this.controllers.forEach((controller) => {
      controller.abort();
    });
    this.controllers = [];
    this.stopWatchingShadowRoots?.();
    this.stopWatchingShadowRoots = undefined;
    this.state = { isRecording: false, stepCount: this.steps.length };

    const now = Date.now();
    const script: FormScript = {
      version: FORMSCRIPT_VERSION,
      id: nanoid(),
      name: `Recording ${new Date(now).toISOString()}`,
      createdAt: now,
      updatedAt: now,
      origin: location.origin,
      steps: this.steps,
    };
    this.options.hooks?.onRecordStop?.(script);
    return {
      version: 2,
      id: script.id,
      name: script.name,
      createdAt: script.createdAt,
      updatedAt: script.updatedAt,
      origin: script.origin,
      steps: script.steps,
      actions: this.actions,
    };
  }

  private attachListeners(root: EventTarget): void {
    const controller = new AbortController();
    this.controllers.push(controller);

    root.addEventListener("input", (event) => this.onInput(event as InputEvent), {
      capture: true,
    });
    root.addEventListener("change", (event) => this.onChange(event), {
      capture: true,
    });
    root.addEventListener("focus", (event) => this.onFocus(event as FocusEvent), {
      capture: true,
    });
    root.addEventListener("blur", (event) => this.onBlur(event as FocusEvent), {
      capture: true,
    });
    root.addEventListener("click", (event) => this.onClick(event as MouseEvent), {
      capture: true,
    });
    root.addEventListener("keydown", (event) => this.onKeyDown(event as KeyboardEvent), {
      capture: true,
    });
    root.addEventListener("submit", (event) => this.onSubmit(event as SubmitEvent), {
      capture: true,
    });
  }

  private attachNavigationListeners(): void {
    const controller = new AbortController();
    this.controllers.push(controller);

    window.addEventListener("popstate", (event) => this.onPopState(event as PopStateEvent));

    window.addEventListener("hashchange", (_event) => this.onHashChange());
  }

  private onPopState(_event: PopStateEvent): void {
    if (!this.state.isRecording) return;
    this.captureNavigation(location.href, "popstate");
  }

  private onHashChange(): void {
    if (!this.state.isRecording) return;
    this.captureNavigation(location.href, "popstate");
  }

  private captureNavigation(
    url: string,
    triggeredBy: "link" | "form" | "script" | "popstate" = "link",
  ): void {
    const step: FormScriptStep = {
      type: "navigate",
      url,
      triggeredBy,
      timestamp: Math.round(performance.now() - this.startTime),
    };
    this.steps.push(step);
  }

  private capture(
    type: RecordedAction["type"],
    el: Element,
    value?: string | boolean | string[],
    metadataOverride?: StepMetadata,
  ): void {
    if (this.shouldIgnore(el)) {
      return;
    }

    const now = performance.now();
    const delay = now - this.lastActionTime;
    this.lastActionTime = now;

    const selector = extractSelectors(el);
    const baseTimestamp = Math.round(now - this.startTime);

    const action = createRecordedAction(
      type,
      selector,
      value,
      baseTimestamp,
      this.options.captureDelay === false ? 0 : delay,
    );
    const metadata =
      metadataOverride ??
      this.buildStepMetadata(type, el, value, baseTimestamp, selector.strategies[0]?.value);

    const step = mapRecordedTypeToStep(
      type,
      toFormSelectorStrategy(selector),
      value,
      baseTimestamp,
      metadata,
    );

    if (step && "fallbacks" in step) {
      step.fallbacks = buildSelectorFallbacks(el);
    }

    const coalesceTargetIndex = getCoalesceInputActionIndex(
      this.actions,
      type,
      selector,
      value,
      baseTimestamp,
    );
    if (coalesceTargetIndex !== null) {
      mergeInputActionAt(
        this.actions,
        coalesceTargetIndex,
        value,
        baseTimestamp,
        delay,
        this.options.captureDelay !== false,
      );
      if (step && step.type === "input") {
        const stepIndex = getLastInputStepIndex(this.steps);
        if (stepIndex !== null) {
          mergeInputStepAt(this.steps, stepIndex, step.value, step.timestamp);
          const existing = this.steps[stepIndex];
          if (existing && existing.type === "input") {
            if (step.metadata) {
              existing.metadata = step.metadata;
            }
          }
        }
      }
      return;
    }

    this.actions.push(action);
    this.options.onAction?.(action);

    if (!step) {
      return;
    }

    const mapped = this.options.hooks?.onStep ? this.options.hooks.onStep(step) : step;
    if (!mapped) {
      return;
    }

    this.steps.push(mapped);
  }

  private shouldIgnore(el: Element): boolean {
    return matchesAnySelector(el, this.options.ignore ?? []);
  }

  private onInput(event: InputEvent): void {
    const el = getEventTargetElement(event);
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
      return;
    }

    if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
      return;
    }

    const value = el.value;
    if (isReactDatePickerInput(el)) {
      this.activeDatepickerInput = el;
      const fallback = value ? null : inferDatepickerValueFromOpenPicker();
      this.capture(
        "input",
        el,
        value || fallback?.displayValue || "",
        buildDatepickerCommitMetadata("input", fallback?.isoDate),
      );
      return;
    }
    this.capture("input", el, value);
  }

  private onChange(event: Event): void {
    const el = getEventTargetElement(event);
    if (!el) {
      return;
    }

    if (el instanceof HTMLSelectElement) {
      if (isReactDatePickerMonthOrYearSelect(el)) {
        // Collapse datepicker month/year changes into final day commit.
        return;
      }
      const selectedOptions = Array.from(el.selectedOptions);
      const values = selectedOptions.map((option) => option.value);
      const firstOption = selectedOptions[0];
      const metadata: StepMetadata = {
        controlType: "native-select",
        commitReason: "change",
      };
      if (firstOption?.value) {
        metadata.optionId = firstOption.value;
      }
      const optionLabel = firstOption?.textContent?.trim();
      if (optionLabel) {
        metadata.optionLabel = optionLabel;
      }
      this.capture("select", el, el.multiple ? values : (values[0] ?? ""), metadata);
      return;
    }

    if (el instanceof HTMLInputElement) {
      if (isReactDatePickerInputLike(el)) {
        this.activeDatepickerInput = el;
        const value = el.value;
        const fallback = value ? null : inferDatepickerValueFromOpenPicker();
        this.capture(
          "change",
          el,
          value || fallback?.displayValue || "",
          buildDatepickerCommitMetadata("change", fallback?.isoDate),
        );
        return;
      }

      if (el.type === "checkbox") {
        this.capture("input", el, String(el.checked));
        return;
      }

      if (el.type === "radio") {
        this.capture("input", el, String(el.checked));
        return;
      }

      this.capture("change", el, el.value);
    }
  }

  private onFocus(event: FocusEvent): void {
    const el = getEventTargetElement(event);
    if (isFormField(el)) {
      this.capture("focus", el);
    }
  }

  private onBlur(event: FocusEvent): void {
    const el = getEventTargetElement(event);
    if (isFormField(el)) {
      if (isReactSelectInput(el)) {
        this.lastReactSelectInput = null;
      }
      this.capture("blur", el);
    }
  }

  private onClick(event: MouseEvent): void {
    const el = getEventTargetElement(event);
    if (!el) {
      return;
    }

    const target = this.getClickableTarget(el);
    if (!target || this.shouldIgnore(target)) {
      return;
    }

    if (this.captureReactSelectOption(target)) {
      return;
    }

    if (this.captureDatePickerDaySelection(target)) {
      return;
    }

    if (isReactDatePickerInput(target)) {
      this.activeDatepickerInput = target;
    }

    if (isReactSelectInput(target)) {
      this.lastReactSelectInput = target;
    }

    if (target instanceof HTMLAnchorElement && target.href) {
      if (target.target !== "_blank" && !target.href.startsWith("#")) {
        this.captureNavigation(target.href, "link");
      }
    }

    this.capture("click", target);
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (!["Enter", "Tab", "Escape"].includes(event.key)) {
      return;
    }

    const el = getEventTargetElement(event);
    if (!el) {
      return;
    }

    const isButton = el instanceof HTMLButtonElement || el.getAttribute("role") === "button";
    if (!isFormField(el) && !isButton) {
      return;
    }

    const selector = extractSelectors(el);
    this.lastKeyboardEvent = {
      selectorValue: selector.strategies[0]?.value ?? "",
      key: event.key,
      timestamp: Math.round(performance.now() - this.startTime),
    };
    this.capture("keyboard", el, event.key);
  }

  private captureReactSelectOption(target: Element): boolean {
    if (target.getAttribute("role") !== "option") {
      return false;
    }
    const input = this.lastReactSelectInput;
    if (!input) {
      return false;
    }
    if (!isOptionOwnedByReactSelectInput(input, target)) {
      return false;
    }
    const optionId =
      target.getAttribute("data-value") ?? target.getAttribute("data-id") ?? undefined;
    const optionLabel = target.textContent?.trim() ?? undefined;
    const metadata: StepMetadata = {
      controlType: "react-select",
      commitReason: "option-select",
    };
    if (optionId) {
      metadata.optionId = optionId;
    }
    if (optionLabel) {
      metadata.optionLabel = optionLabel;
    }
    this.capture("select", input, optionId ?? optionLabel ?? "", metadata);
    this.lastReactSelectInput = null;
    return true;
  }

  private captureDatePickerDaySelection(target: Element): boolean {
    const ariaLabel = target.getAttribute("aria-label");
    if (!ariaLabel) {
      return false;
    }
    const dateInfo = parseReactDatepickerAriaLabel(ariaLabel);
    if (!dateInfo) {
      return false;
    }
    const dateInput = this.activeDatepickerInput;
    if (!dateInput) {
      return false;
    }
    const value = dateInput.value || dateInfo.displayValue;
    this.capture("input", dateInput, value, {
      controlType: "datepicker",
      commitReason: "calendar-day",
      normalizedValue: dateInfo.isoDate,
      optionLabel: ariaLabel,
    });
    return true;
  }

  private buildStepMetadata(
    type: RecordedAction["type"],
    el: Element,
    value: string | boolean | string[] | undefined,
    timestamp: number,
    selectorValue?: string,
  ): StepMetadata {
    const fieldType = (el as HTMLInputElement).type ?? el.tagName.toLowerCase();
    const selector = extractSelectors(el);
    const metadata: StepMetadata = {};
    const controlType = inferControlType(type, fieldType, el);
    if (controlType) {
      metadata.controlType = controlType;
    }
    const commitReason = inferCommitReason(type, this.lastKeyboardEvent, selectorValue, timestamp);
    if (commitReason) {
      metadata.commitReason = commitReason;
    }
    if (selector.source) {
      metadata.selectorSource = selector.source;
    }
    if (selector.confidence) {
      metadata.selectorConfidence = selector.confidence;
    }
    if (typeof value === "string" && metadata.controlType === "currency") {
      metadata.normalizedValue = value.replace(/[,\s]/g, "");
    }
    return metadata;
  }

  private onSubmit(event: SubmitEvent): void {
    const el = getEventTargetElement(event);
    if (el instanceof HTMLFormElement) {
      const action = el.action || location.href;
      if (action && action !== `${location.origin}/`) {
        this.captureNavigation(action, "form");
      }
      this.capture("submit", el);
    }
  }

  private getClickableTarget(el: Element): Element | null {
    const target = el.closest(
      [
        "button",
        "a[href]",
        "input",
        "select",
        "textarea",
        "label",
        "[aria-label^='Choose ']",
        // react-datepicker-like calendars often use aria-labels like:
        // "Thursday, April 30th, 2026" or "Today, Wednesday, April 29th, 2026"
        "[aria-label^='Today, ']",
        "[aria-label^='Sunday, ']",
        "[aria-label^='Monday, ']",
        "[aria-label^='Tuesday, ']",
        "[aria-label^='Wednesday, ']",
        "[aria-label^='Thursday, ']",
        "[aria-label^='Friday, ']",
        "[aria-label^='Saturday, ']",
        "[role='button']",
        "[role='link']",
        "[role='option']",
        "[role='menuitem']",
        "[role='combobox']",
        "[aria-haspopup='listbox']",
        "[aria-haspopup='menu']",
      ].join(","),
    );

    if (!target) {
      return this.resolveReactSelectControlTarget(el);
    }
    if (target instanceof HTMLLabelElement && target.control) {
      return target.control;
    }
    return target;
  }

  private resolveReactSelectControlTarget(el: Element): Element | null {
    const control = el.closest("div[class*='-control']");
    if (!control) {
      return null;
    }

    const combo = control.querySelector(
      "input[role='combobox'][id^='react-select-'], input[id^='react-select-'][type='text']",
    );
    return combo instanceof Element ? combo : null;
  }
}

function inferControlType(
  type: RecordedAction["type"],
  fieldType: string,
  el: Element,
): StepMetadata["controlType"] {
  if (type === "select") {
    if (el instanceof HTMLSelectElement) return "native-select";
    return "react-select";
  }
  if (el.getAttribute("role") === "combobox") return "react-select";
  if (fieldType === "button" || type === "click") return "button";
  if (
    fieldType === "number" ||
    /currency|amount|limit|price/i.test(el.getAttribute("name") ?? "")
  ) {
    return "currency";
  }
  if (
    (el as HTMLElement).className?.includes("react-datepicker") ||
    el.getAttribute("aria-label")?.startsWith("Choose ")
  ) {
    return "datepicker";
  }
  if (type === "input" || type === "change") return "text";
  return "unknown";
}

function inferCommitReason(
  type: RecordedAction["type"],
  lastKeyboardEvent: { selectorValue: string; key: string; timestamp: number } | undefined,
  selectorValue: string | undefined,
  timestamp: number,
): StepMetadata["commitReason"] {
  if (type === "keyboard") return "keyboard";
  if (type === "click") return "click";
  if (type === "change") return "change";
  if (type === "select") return "option-select";
  if (type === "input" && lastKeyboardEvent && selectorValue) {
    const sameField = lastKeyboardEvent.selectorValue === selectorValue;
    const near = timestamp - lastKeyboardEvent.timestamp <= 1500;
    if (sameField && near && lastKeyboardEvent.key === "Tab") return "tab";
    if (sameField && near && lastKeyboardEvent.key === "Enter") return "enter";
  }
  return type === "input" ? "input" : "unknown";
}
