import type { StepMetadata } from "./schema";

export function isReactDatePickerInput(target: Element): target is HTMLInputElement {
  if (!(target instanceof HTMLInputElement)) {
    return false;
  }
  return (
    target.classList.contains("react-datepicker-ignore-onclickoutside") ||
    target.closest(".react-datepicker-wrapper") !== null
  );
}

export function isReactDatePickerInputLike(target: HTMLInputElement): boolean {
  return (
    target.classList.contains("react-datepicker-ignore-onclickoutside") ||
    target.closest(".react-datepicker-wrapper") !== null
  );
}

export function isReactDatePickerMonthOrYearSelect(el: HTMLSelectElement): boolean {
  return (
    el.classList.contains("react-datepicker__month-select") ||
    el.classList.contains("react-datepicker__year-select")
  );
}

export function parseReactDatepickerAriaLabel(
  ariaLabel: string,
): { isoDate: string; displayValue: string } | null {
  const parsed = ariaLabel.match(
    /^(?:Choose\s+)?(?:Today\s*,\s*)?(?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\s*,\s+([A-Za-z]+)\s+(\d+)(?:st|nd|rd|th)\s*,\s+(\d{4})(?:\s*,\s*selected)?$/i,
  );
  if (!parsed) {
    return null;
  }
  const [, monthName, dayRaw, yearRaw] = parsed;
  if (!monthName || !dayRaw || !yearRaw) {
    return null;
  }
  const month = monthNameToNumber(monthName);
  const day = Number(dayRaw);
  const year = Number(yearRaw);
  if (!month || !Number.isFinite(day) || !Number.isFinite(year)) {
    return null;
  }
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return {
    isoDate: `${year}-${mm}-${dd}`,
    displayValue: `${mm}/${dd}/${year}`,
  };
}

function monthNameToNumber(monthName: string): number | null {
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];
  const index = months.indexOf(monthName.toLowerCase());
  return index >= 0 ? index + 1 : null;
}

export function buildDatepickerCommitMetadata(
  reason: "input" | "change" | "blur",
  normalizedValue?: string,
): StepMetadata {
  const metadata: StepMetadata = {
    controlType: "datepicker",
    commitReason: reason,
  };
  if (normalizedValue) {
    metadata.normalizedValue = normalizedValue;
  }
  return metadata;
}

export function inferDatepickerValueFromOpenPicker(): {
  displayValue: string;
  isoDate: string;
} | null {
  const poppers = Array.from(document.querySelectorAll(".react-datepicker-popper"));
  const visiblePopper = poppers.find(
    (candidate) => candidate instanceof HTMLElement && isVisible(candidate),
  );
  if (!(visiblePopper instanceof HTMLElement)) {
    return null;
  }

  const monthSelect = visiblePopper.querySelector(".react-datepicker__month-select");
  const yearSelect = visiblePopper.querySelector(".react-datepicker__year-select");
  const activeDay = visiblePopper.querySelector(
    ".react-datepicker__day--selected, .react-datepicker__day--keyboard-selected",
  );
  if (
    !(monthSelect instanceof HTMLSelectElement) ||
    !(yearSelect instanceof HTMLSelectElement) ||
    !(activeDay instanceof HTMLElement)
  ) {
    return null;
  }

  const month = Number(monthSelect.value) + 1;
  const year = Number(yearSelect.value);
  const day = Number(activeDay.textContent?.trim() ?? "");
  if (!Number.isFinite(month) || !Number.isFinite(year) || !Number.isFinite(day)) {
    return null;
  }

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return {
    displayValue: `${mm}/${dd}/${year}`,
    isoDate: `${year}-${mm}-${dd}`,
  };
}

function isVisible(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden";
}
