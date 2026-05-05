import { sleep } from "../utils/timing";

export async function waitForElement<T>(
  factory: () => T | null,
  timeoutMs: number,
  intervalMs: number,
): Promise<T | null> {
  const start = Date.now();
  while (Date.now() - start <= timeoutMs) {
    const value = factory();
    if (value) {
      return value;
    }
    await sleep(intervalMs);
  }
  return factory();
}

export function isElementVisible(el: HTMLElement): boolean {
  if (!el.isConnected) {
    return false;
  }
  if (el.getAttribute("aria-hidden") === "true") {
    return false;
  }
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") {
    return false;
  }
  return true;
}

export function findVisibleElementByAriaLabel(label: string): HTMLElement | null {
  const allWithAriaLabel = Array.from(document.querySelectorAll("[aria-label]"));
  const expected = normalizeAriaLabel(label);
  const match = allWithAriaLabel.find(
    (candidate) => normalizeAriaLabel(candidate.getAttribute("aria-label")) === expected,
  );
  return match instanceof HTMLElement && isElementVisible(match) ? match : null;
}

export function normalizeAriaLabel(value: string | null): string {
  return (value ?? "")
    .replace(/\s+/g, " ")
    .replace(/,\s*selected$/i, "")
    .replace(/^Today,\s*/i, "Today, ")
    .trim();
}

export function blurElementIfPossible(el: HTMLElement): void {
  const maybeInput = el as HTMLInputElement | HTMLTextAreaElement;
  if (typeof maybeInput.blur === "function") {
    maybeInput.blur();
    return;
  }
  el.dispatchEvent(new FocusEvent("blur", { bubbles: true }));
}

export function focusElement(el: HTMLInputElement | HTMLTextAreaElement): void {
  if (document.activeElement !== el) {
    el.focus();
  }
}
