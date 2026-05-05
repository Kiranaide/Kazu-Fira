import { sleep } from "../utils/timing";
import {
  blurElementIfPossible,
  findVisibleElementByAriaLabel,
  isElementVisible,
  waitForElement,
} from "./replayer-utils";

export async function selectDatePickerDay(
  el: Element,
  dayAriaLabel: string,
  normalizedValue?: string,
): Promise<void> {
  const trigger = el as HTMLElement;
  trigger.click();
  const ariaLookupTimeoutMs = normalizedValue ? 260 : 1400;
  const dayByAria = await waitForElement(
    () => findVisibleElementByAriaLabel(dayAriaLabel),
    ariaLookupTimeoutMs,
    50,
  );
  if (dayByAria) {
    dayByAria.click();
    blurElementIfPossible(trigger);
    await sleep(35);
    return;
  }

  const dayByNormalized = normalizedValue
    ? await findDatePickerDayByNormalizedValue(normalizedValue)
    : null;
  if (dayByNormalized) {
    dayByNormalized.click();
    blurElementIfPossible(trigger);
    await sleep(35);
    return;
  }

  throw new Error(`Datepicker day not found (${dayAriaLabel})`);
}

export function getVisibleDatePickerPopper(): HTMLElement | null {
  const poppers = Array.from(document.querySelectorAll(".react-datepicker-popper"));
  const visible = poppers.find(
    (candidate) => candidate instanceof HTMLElement && isElementVisible(candidate),
  );
  return visible instanceof HTMLElement ? visible : null;
}

export function getVisibleRdpRoot(): HTMLElement | null {
  const roots = Array.from(document.querySelectorAll(".rdp-root"));
  return (
    roots.find(
      (candidate): candidate is HTMLElement =>
        candidate instanceof HTMLElement && isElementVisible(candidate),
    ) ?? null
  );
}

export function toDisplayDate(isoDate: string | undefined): string | null {
  if (!isoDate) {
    return null;
  }
  const parsed = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parsed) {
    return null;
  }
  const [, yyyy, mm, dd] = parsed;
  if (!yyyy || !mm || !dd) {
    return null;
  }
  return `${mm}/${dd}/${yyyy}`;
}

export async function setDatePickerInputValue(el: Element, value: string): Promise<void> {
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
    return;
  }

  const prototype =
    el instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
  const nativeValueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  nativeValueSetter?.call(el, value);
  if (el.value !== value) {
    el.value = value;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  (el as HTMLElement).dispatchEvent(new FocusEvent("blur", { bubbles: true }));
  await sleep(10);
}

export async function setMuiSelectOptionByDataValue(
  combobox: HTMLElement,
  target: string,
): Promise<void> {
  combobox.click();
  const targetEscaped = target;
  const option = await waitForElement(
    () =>
      Array.from(document.querySelectorAll("[role='option'][data-value]")).find((candidate) => {
        if (!(candidate instanceof HTMLElement)) return false;
        if (!isElementVisible(candidate)) return false;
        return candidate.getAttribute("data-value") === targetEscaped;
      }) as HTMLElement | null,
    1400,
    50,
  );

  if (!option) return;

  option.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  option.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true }));
  option.click();
  await sleep(35);
}

function normalizeMuiSelectText(text: string | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim().toLowerCase();
}

async function setRdpMonthYearFromIsoDate(
  paper: HTMLElement,
  monthNumber: number,
  year: string,
): Promise<void> {
  const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const monthName = MONTH_NAMES[monthNumber - 1];
  if (!monthName) return;

  const comboSelects = Array.from(
    paper.querySelectorAll("div[role='combobox'][aria-haspopup='listbox']"),
  ).filter((el): el is HTMLElement => el instanceof HTMLElement);

  const monthCombo = comboSelects.find(
    (el) => normalizeMuiSelectText(el.textContent) === monthName.toLowerCase(),
  );
  const yearCombo = comboSelects.find((el) =>
    /^\d{4}$/.test(normalizeMuiSelectText(el.textContent)),
  );

  if (monthCombo instanceof HTMLElement) {
    await setMuiSelectOptionByDataValue(monthCombo, monthName);
  }
  if (yearCombo instanceof HTMLElement) {
    await setMuiSelectOptionByDataValue(yearCombo, year);
  }
}

export async function findDatePickerDayByNormalizedValue(
  isoDate: string,
): Promise<HTMLElement | null> {
  const parsed = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!parsed) {
    return null;
  }
  const [, yyyy, mm, dd] = parsed;
  if (!yyyy || !mm || !dd) {
    return null;
  }

  const rdpRoot = getVisibleRdpRoot();
  if (rdpRoot) {
    const paper =
      rdpRoot.closest(".MuiPaper-root") ?? rdpRoot.closest('[role="presentation"]') ?? rdpRoot;
    if (paper instanceof HTMLElement) {
      const monthNumber = Number(mm);
      if (Number.isFinite(monthNumber)) {
        await setRdpMonthYearFromIsoDate(paper, Number(monthNumber), yyyy);
      }
    }

    const cell = rdpRoot.querySelector(`[data-day="${isoDate}"]`) as HTMLElement | null;
    if (cell) {
      const button = (cell.querySelector("button[aria-label]") ??
        cell.querySelector("button")) as HTMLButtonElement | null;
      if (button instanceof HTMLElement && isElementVisible(button)) {
        return button;
      }
    }
  }

  const popper = getVisibleDatePickerPopper();
  if (!popper) {
    return null;
  }

  const monthSelect = popper.querySelector(".react-datepicker__month-select");
  const yearSelect = popper.querySelector(".react-datepicker__year-select");
  if (monthSelect instanceof HTMLSelectElement) {
    const targetMonth = String(Number(mm) - 1);
    if (monthSelect.value !== targetMonth) {
      monthSelect.value = targetMonth;
      monthSelect.dispatchEvent(new Event("change", { bubbles: true }));
      await sleep(35);
    }
  }
  if (yearSelect instanceof HTMLSelectElement) {
    if (yearSelect.value !== yyyy) {
      yearSelect.value = yyyy;
      yearSelect.dispatchEvent(new Event("change", { bubbles: true }));
      await sleep(35);
    }
  }

  const dayClassThreeDigits = `.react-datepicker__day--${String(Number(dd)).padStart(3, "0")}`;
  const dayClassTwoDigits = `.react-datepicker__day--${dd}`;
  const allMatches = Array.from(
    popper.querySelectorAll(`${dayClassThreeDigits}, ${dayClassTwoDigits}`),
  );
  const inMonth = allMatches.find(
    (candidate) =>
      candidate instanceof HTMLElement &&
      !candidate.classList.contains("react-datepicker__day--outside-month"),
  );
  if (inMonth instanceof HTMLElement) {
    return inMonth;
  }
  const anyVisible = allMatches.find((candidate) => candidate instanceof HTMLElement);
  return anyVisible instanceof HTMLElement ? anyVisible : null;
}
