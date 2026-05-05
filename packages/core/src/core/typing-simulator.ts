import { sleep } from "../utils/timing";
import type { FormScriptStep } from "./schema";

function focusElement(el: HTMLInputElement | HTMLTextAreaElement): void {
  if (document.activeElement !== el) {
    el.focus();
  }
}

function blurElement(el: HTMLInputElement | HTMLTextAreaElement): void {
  if (typeof el.blur === "function") {
    el.blur();
    return;
  }
  (el as HTMLElement).dispatchEvent(new FocusEvent("blur", { bubbles: true }));
  (el as HTMLElement).dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
}

function shouldCommitInputOnBlur(
  metadata: Extract<FormScriptStep, { type: "input" }>["metadata"],
): boolean {
  return metadata?.commitReason === "change" || metadata?.commitReason === "tab";
}

async function waitForStableInputValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  initialValue: string,
  timeoutMs: number,
  stableMs: number,
): Promise<void> {
  let lastValue = el.value ?? initialValue;
  let lastChangeAt = Date.now();

  const start = Date.now();
  while (Date.now() - start <= timeoutMs) {
    await sleep(20);
    const current = el.value ?? "";
    if (current !== lastValue) {
      lastValue = current;
      lastChangeAt = Date.now();
    }
    if (Date.now() - lastChangeAt >= stableMs) {
      return;
    }
  }
}

function shouldTypeLikeHuman(el: HTMLInputElement | HTMLTextAreaElement): boolean {
  if (el instanceof HTMLTextAreaElement) {
    return true;
  }
  const textLikeTypes = new Set(["", "text", "search", "email", "tel", "url", "password"]);
  return textLikeTypes.has(el.type);
}

async function typeLikeHuman(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string,
  nativeValueSetter:
    | ((this: HTMLInputElement | HTMLTextAreaElement, v: string) => void)
    | undefined,
): Promise<void> {
  nativeValueSetter?.call(el, "");
  if (el.value !== "") {
    el.value = "";
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));

  let current = "";
  for (const ch of value) {
    current += ch;
    (el as HTMLElement).dispatchEvent(new KeyboardEvent("keydown", { key: ch, bubbles: true }));
    nativeValueSetter?.call(el, current);
    if (el.value !== current) {
      el.value = current;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    (el as HTMLElement).dispatchEvent(new KeyboardEvent("keyup", { key: ch, bubbles: true }));
    await sleep(12);
  }
}

export async function setInputValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string,
  metadata?: Extract<FormScriptStep, { type: "input" }>["metadata"],
): Promise<void> {
  if (el.disabled) return;
  if (el.readOnly) return;

  focusElement(el);

  const prototype =
    el instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;

  const nativeValueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
    const boolVal = value === "true";
    el.checked = boolVal;
    if (el.type === "radio" && boolVal) {
      el.click();
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }

  if (shouldTypeLikeHuman(el)) {
    await typeLikeHuman(el, value, nativeValueSetter);
  } else {
    nativeValueSetter?.call(el, value);
    if (el.value !== value) {
      el.value = value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (shouldCommitInputOnBlur(metadata)) {
    blurElement(el);
    const valueAtCommit = el.value;
    await waitForStableInputValue(el, valueAtCommit, 300, 60);
  }
}
