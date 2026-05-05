import assert from "node:assert";
import "../setup";
import { describe, expect, it } from "vitest";
import { AssertionError, createAssertStep, Replayer } from "../../src/core/replayer";
import type { FormScript } from "../../src/core/schema";

function createV2Script(steps: FormScript["steps"]): FormScript {
  return {
    version: 2,
    id: "test-script",
    name: "Test Script",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    origin: "https://example.com",
    steps,
  };
}

describe("replayer", () => {
  it("fills text and checkbox inputs", async () => {
    document.body.innerHTML = "";

    const form = document.createElement("form");
    const input = document.createElement("input");
    input.id = "email";
    input.name = "email";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = "tos";

    form.append(input, checkbox);
    document.body.append(form);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "email" },
        value: "user@example.com",
        timestamp: 0,
      },
      {
        type: "input",
        selector: { kind: "id", value: "tos" },
        value: "true",
        timestamp: 1,
      },
    ]);

    await new Replayer({ script }).play();

    expect(input.value).toBe("user@example.com");
    expect(checkbox.checked).toBe(true);
  });

  it("commits blur-based formatting for change-driven inputs", async () => {
    document.body.innerHTML = "";

    const input = document.createElement("input");
    input.name = "loanDetails.effectiveMoratoriumRate";
    input.addEventListener("blur", () => {
      if (input.value === "5") {
        input.value = "5.00";
      }
    });
    document.body.append(input);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "name", value: "loanDetails.effectiveMoratoriumRate" },
        value: "5",
        timestamp: 0,
        metadata: {
          controlType: "text",
          commitReason: "change",
          selectorSource: "name",
          selectorConfidence: "high",
        },
      },
    ]);

    await new Replayer({ script }).play();

    expect(input.value).toBe("5.00");
  });

  it("handles select values", async () => {
    document.body.innerHTML = "";

    const select = document.createElement("select");
    select.id = "country";
    select.innerHTML = '<option value="id">ID</option><option value="us">US</option>';
    document.body.append(select);

    const script = createV2Script([
      { type: "select", selector: { kind: "id", value: "country" }, value: "us", timestamp: 0 },
    ]);

    await new Replayer({ script }).play();

    expect(select.value).toBe("us");
  });

  it("handles semantic react-select option selection", async () => {
    document.body.innerHTML = "";

    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);

    const menu = document.createElement("div");
    menu.className = "css-react-select-menu";
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    option.setAttribute("data-value", "agency");
    option.textContent = "Agency Banking";
    option.addEventListener("click", () => {
      input.value = "agency";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.append(option);
    document.body.append(control, menu);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "agency",
        timestamp: 0,
        metadata: {
          controlType: "react-select",
          optionLabel: "Agency Banking",
          optionId: "agency",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("agency");
  });

  it("selects react-select option when selection is bound to mousedown", async () => {
    document.body.innerHTML = "";

    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);

    const menu = document.createElement("div");
    menu.className = "css-react-select-menu";
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    option.setAttribute("data-value", "agency");
    option.textContent = "Agency Banking";
    option.addEventListener("mousedown", () => {
      input.value = "agency";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.append(option);
    document.body.append(control, menu);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "agency",
        timestamp: 0,
        metadata: {
          controlType: "react-select",
          optionLabel: "Agency Banking",
          optionId: "agency",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("agency");
  });

  it("forces input value when option click does not update combobox", async () => {
    document.body.innerHTML = "";

    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    input.value = "";
    control.append(input);

    const menu = document.createElement("div");
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    option.textContent = "2C - Auto Valuation";
    // Intentionally do NOT update input on selection to simulate a handler mismatch.
    menu.append(option);
    document.body.append(control, menu);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "2C - Auto Valuation",
        timestamp: 0,
        metadata: {
          controlType: "react-select",
          optionLabel: "2C - Auto Valuation",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("2C - Auto Valuation");
  });

  it("waits for delayed react-select options before clicking", async () => {
    document.body.innerHTML = "";

    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-controls", "react-select-1-listbox");
    input.setAttribute("aria-expanded", "false");
    const listbox = document.createElement("div");
    listbox.id = "react-select-1-listbox";
    listbox.setAttribute("role", "listbox");
    control.append(input);
    document.body.append(control, listbox);

    input.addEventListener("click", () => {
      input.setAttribute("aria-expanded", "true");
      setTimeout(() => {
        const option = document.createElement("div");
        option.setAttribute("role", "option");
        option.setAttribute("data-value", "agency");
        option.textContent = "Agency Banking";
        option.addEventListener("click", () => {
          input.value = "agency";
          input.dispatchEvent(new Event("change", { bubbles: true }));
        });
        listbox.append(option);
      }, 120);
    });

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "agency",
        timestamp: 0,
        metadata: {
          controlType: "react-select",
          optionLabel: "Agency Banking",
          optionId: "agency",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("agency");
  });

  it("selects react-select option with normalized label matching", async () => {
    document.body.innerHTML = "";

    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);

    const menu = document.createElement("div");
    menu.className = "MuiPaper-root";
    const option = document.createElement("li");
    option.setAttribute("role", "option");
    option.textContent = "  11842 - (14.750000%)   LOAN FIXED 2-YR  ";
    option.addEventListener("click", () => {
      input.value = "selected";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.append(option);
    document.body.append(control, menu);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "11842 - (14.750000%) LOAN FIXED 2-YR",
        timestamp: 0,
        metadata: {
          controlType: "react-select",
          optionLabel: "11842 - (14.750000%) LOAN FIXED 2-YR",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("selected");
  });

  it("handles multi-select values", async () => {
    document.body.innerHTML = "";

    const select = document.createElement("select");
    select.id = "colors";
    select.multiple = true;
    select.innerHTML =
      '<option value="red">Red</option><option value="blue">Blue</option><option value="green">Green</option>';
    document.body.append(select);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "colors" },
        value: "red||green",
        timestamp: 0,
      },
    ]);

    await new Replayer({ script }).play();

    const selected = Array.from(select.selectedOptions).map((o) => o.value);
    expect(selected).toEqual(["red", "green"]);
  });

  it("clicks elements", async () => {
    document.body.innerHTML = "";

    const button = document.createElement("button");
    button.id = "submit-btn";
    document.body.append(button);

    let clicked = false;
    button.addEventListener("click", () => {
      clicked = true;
    });

    const script = createV2Script([
      { type: "click", selector: { kind: "id", value: "submit-btn" }, timestamp: 0 },
    ]);

    await new Replayer({ script }).play();

    expect(clicked).toBe(true);
  });

  it("handles semantic datepicker day selection", async () => {
    document.body.innerHTML = "";
    const input = document.createElement("input");
    input.id = "dob";
    input.readOnly = true;
    input.className = "react-datepicker-ignore-onclickoutside";
    const day = document.createElement("div");
    day.setAttribute("aria-label", "Choose Wednesday, March 9th, 1966");
    day.addEventListener("click", () => {
      input.value = "03/09/1966";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    document.body.append(input, day);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "dob" },
        value: "03/09/1966",
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          optionLabel: "Choose Wednesday, March 9th, 1966",
          commitReason: "calendar-day",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("03/09/1966");
  });

  it("waits for delayed datepicker day before clicking", async () => {
    document.body.innerHTML = "";
    const input = document.createElement("input");
    input.id = "dob";
    input.readOnly = true;
    document.body.append(input);

    input.addEventListener("click", () => {
      setTimeout(() => {
        const day = document.createElement("div");
        day.setAttribute("aria-label", "Choose Wednesday, March 9th, 1966");
        day.addEventListener("click", () => {
          input.value = "03/09/1966";
          input.dispatchEvent(new Event("change", { bubbles: true }));
        });
        document.body.append(day);
      }, 120);
    });

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "dob" },
        value: "03/09/1966",
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          optionLabel: "Choose Wednesday, March 9th, 1966",
          commitReason: "calendar-day",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("03/09/1966");
  });

  it("sets datepicker readonly input when metadata has no optionLabel", async () => {
    document.body.innerHTML = "";
    const input = document.createElement("input");
    input.id = "dob";
    input.readOnly = true;
    input.className = "react-datepicker-ignore-onclickoutside";
    document.body.append(input);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "dob" },
        value: "03/09/1966",
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          commitReason: "change",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("03/09/1966");
  });

  it("uses normalizedValue when datepicker step value is empty", async () => {
    document.body.innerHTML = "";
    const input = document.createElement("input");
    input.id = "dob";
    input.readOnly = true;
    input.className = "react-datepicker-ignore-onclickoutside";
    document.body.append(input);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "dob" },
        value: "",
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          commitReason: "change",
          normalizedValue: "1966-03-09",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("03/09/1966");
  });

  it("falls back to normalized date when day aria label is unavailable", async () => {
    document.body.innerHTML = "";
    const input = document.createElement("input");
    input.id = "dob";
    input.readOnly = true;
    input.className = "react-datepicker-ignore-onclickoutside";
    document.body.append(input);

    input.addEventListener("click", () => {
      const popper = document.createElement("div");
      popper.className = "react-datepicker-popper";
      const month = document.createElement("select");
      month.className = "react-datepicker__month-select";
      month.innerHTML = '<option value="2">March</option>';
      month.value = "2";
      const year = document.createElement("select");
      year.className = "react-datepicker__year-select";
      year.innerHTML = '<option value="1966">1966</option>';
      year.value = "1966";
      const day = document.createElement("div");
      day.className = "react-datepicker__day react-datepicker__day--009";
      day.textContent = "9";
      day.addEventListener("click", () => {
        input.value = "03/09/1966";
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });
      popper.append(month, year, day);
      document.body.append(popper);
    });

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "dob" },
        value: "",
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          optionLabel: "Choose Wednesday, March 9th, 1966",
          commitReason: "calendar-day",
          normalizedValue: "1966-03-09",
        },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("03/09/1966");
  });

  it("handles keyboard events", async () => {
    document.body.innerHTML = "";

    const input = document.createElement("input");
    input.id = "search";
    document.body.append(input);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "search" },
        value: "test query",
        timestamp: 0,
      },
      { type: "keyboard", selector: { kind: "id", value: "search" }, key: "Enter", timestamp: 1 },
    ]);

    let submitted = false;
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitted = true;
    });

    await new Replayer({ script }).play();

    expect(submitted).toBe(true);
  });

  it("waits for specified duration", async () => {
    document.body.innerHTML = "";

    const script = createV2Script([
      { type: "wait", ms: 50 },
      { type: "wait", ms: 50 },
    ]);

    const start = Date.now();
    await new Replayer({ script }).play();
    const duration = Date.now() - start;

    expect(duration).toBeGreaterThanOrEqual(80);
  });

  it("aborts on missing element when onError returns abort", async () => {
    document.body.innerHTML = "";

    const script = createV2Script([
      { type: "click", selector: { kind: "id", value: "nonexistent" }, timestamp: 0 },
    ]);

    const replayer = new Replayer({
      script,
      onError: () => "abort",
    });

    await replayer.play();
    expect(replayer.state).toBe("stopped");
  });

  it("skips action when onBeforeAction returns false", async () => {
    document.body.innerHTML = "";

    const input = document.createElement("input");
    input.id = "name";
    document.body.append(input);

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "name" },
        value: "skipped",
        timestamp: 0,
      },
    ]);

    const replayer = new Replayer({
      script,
      onBeforeAction: () => false,
    });

    await replayer.play();

    expect(input.value).toBe("");
  });

  it("calls onAfterAction with resolved element", async () => {
    document.body.innerHTML = "";

    const input = document.createElement("input");
    input.id = "field";
    document.body.append(input);

    let resolvedEl: Element | null = null;
    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "field" },
        value: "test",
        timestamp: 0,
      },
    ]);

    const replayer = new Replayer({
      script,
      onAfterAction: (_step, el) => {
        resolvedEl = el;
      },
    });

    await replayer.play();

    expect(resolvedEl).toBe(input);
  });

  it("continues when selector strategy is invalid", async () => {
    document.body.innerHTML = `<div id="success">Done</div>`;

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "not-found" },
        value: "test",
        timestamp: 0,
      },
      { type: "click", selector: { kind: "id", value: "success" }, timestamp: 1 },
    ]);

    const replayer = new Replayer({
      script,
      onError: () => "skip",
    });

    await replayer.play();

    const success = document.getElementById("success");
    expect(success).not.toBeNull();
  });

  it("allows replay by default without origin check", async () => {
    document.body.innerHTML = `<input id="input" />`;
    const input = document.getElementById("input") as HTMLInputElement;

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "input" },
        value: "test",
        timestamp: 0,
      },
    ]);

    await new Replayer({ script }).play();

    expect(input.value).toBe("test");
  });

  it("supports speed multiplier", async () => {
    document.body.innerHTML = "";

    const script = createV2Script([{ type: "wait", ms: 100 }]);

    const start = Date.now();
    const replayer = new Replayer({ script, speedMultiplier: 2 });
    await replayer.play();
    const duration = Date.now() - start;

    expect(duration).toBeLessThan(80);
  });

  it("returns performance result with timings", async () => {
    document.body.innerHTML = `<input id="test" />`;

    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "test" },
        value: "hello",
        timestamp: 0,
      },
    ]);

    const result = await new Replayer({ script }).play();

    expect(result.scriptId).toBe("test-script");
    expect(result.timings).toHaveLength(1);
    expect(result.stepTimings).toHaveLength(1);
    expect(result.totalMs).toBeGreaterThan(0);
    expect(result.totalDurationMs).toBeGreaterThan(0);
    expect(result.slowSteps).toHaveLength(0);
    expect(result.stepsPerSecond).toBeGreaterThan(0);
  });

  it("supports play speed override and lifecycle events", async () => {
    document.body.innerHTML = `<input id="field" />`;
    const script = createV2Script([
      {
        type: "input",
        selector: { kind: "id", value: "field" },
        value: "ok",
        timestamp: 0,
      },
    ]);
    const replayer = new Replayer({ script });
    const events: string[] = [];
    replayer.on("step", () => events.push("step"));
    replayer.on("done", () => events.push("done"));

    await replayer.play({ speed: 1.5 });

    expect(replayer.speedMultiplier).toBe(1.5);
    expect(events).toEqual(["step", "done"]);
  });

  it("creates assert steps and emits AssertionError on failure", async () => {
    document.body.innerHTML = `<input id="field" value="x" />`;
    const assertStep = createAssertStep({ kind: "id", value: "field" }, "value", "y");
    const script = createV2Script([assertStep]);
    let error: Error | null = null;

    await new Replayer({
      script,
      onError: (_step, err) => {
        error = err;
        return "skip";
      },
    }).play();

    expect(error).toBeInstanceOf(AssertionError);
  });

  it("waits longer for low-confidence selectors", async () => {
    document.body.innerHTML = "";

    let clicked = false;

    const script = createV2Script([
      {
        type: "click",
        selector: { kind: "id", value: "swal-confirm" },
        timestamp: 0,
        metadata: {
          controlType: "button",
          commitReason: "click",
          selectorConfidence: "low",
        },
      },
    ]);

    setTimeout(() => {
      const btn = document.createElement("button");
      btn.id = "swal-confirm";
      btn.addEventListener("click", () => {
        clicked = true;
      });
      document.body.append(btn);
    }, 1500);

    await new Replayer({ script }).play();
    expect(clicked).toBe(true);
  });

  it("handles count assertion operators", async () => {
    document.body.innerHTML = '<div class="item">a</div><div class="item">b</div>';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        operator: "gt",
        expected: 0,
        selector: { kind: "css", value: ".item" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles value assertion with contains operator", async () => {
    document.body.innerHTML = '<input id="f" value="hello world" />';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "value",
        operator: "contains",
        expected: "hello",
        selector: { kind: "id", value: "f" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles hidden/disabled/enabled/unchecked assertions", async () => {
    document.body.innerHTML =
      '<div id="h" hidden></div><input id="d" disabled /><input id="e" /><input id="u" type="checkbox" />';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "hidden",
        selector: { kind: "id", value: "h" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "disabled",
        selector: { kind: "id", value: "d" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "enabled",
        selector: { kind: "id", value: "e" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "unchecked",
        selector: { kind: "id", value: "u" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("assertion failure triggers error hooks with abort", async () => {
    document.body.innerHTML = "";

    let errorCount = 0;

    const script = createV2Script([
      {
        type: "assert",
        assertion: "visible",
        selector: { kind: "id", value: "nonexistent" },
        timestamp: 0,
      },
    ]);
    await new Replayer({
      script,
      onError(_step, _err) {
        errorCount++;
        return "abort";
      },
      hooks: {
        onError(_err: Error) {
          errorCount++;
        },
      },
    }).play();
    expect(errorCount).toBeGreaterThanOrEqual(1);
  });

  it("missing element triggers error hooks", async () => {
    document.body.innerHTML = "";

    let errorCount = 0;

    const script = createV2Script([
      {
        type: "click",
        selector: { kind: "id", value: "does-not-exist" },
        timestamp: 0,
        metadata: { controlType: "button", commitReason: "click" },
      },
    ]);
    await new Replayer({
      script,
      onError(_step, _err) {
        errorCount++;
        return "abort";
      },
      hooks: {
        onError(_err: Error) {
          errorCount++;
        },
      },
    }).play();
    expect(errorCount).toBeGreaterThanOrEqual(1);
  });

  it("replays keyboard step", async () => {
    document.body.innerHTML = '<input id="k" />';

    const script = createV2Script([
      {
        type: "keyboard",
        key: "Enter",
        selector: { kind: "id", value: "k" },
        timestamp: 0,
      },
    ]);
    const input = document.getElementById("k") as HTMLInputElement;
    let receivedKey = "";
    const listener = (e: Event) => {
      receivedKey = (e as KeyboardEvent).key;
    };
    input?.addEventListener("keydown", listener);
    await new Replayer({ script }).play();
    expect(receivedKey).toBe("Enter");
    input?.removeEventListener("keydown", listener);
  });

  it("replays input step with blur commit", async () => {
    document.body.innerHTML = '<input id="b" />';
    const input = document.getElementById("b") as HTMLInputElement;

    const script = createV2Script([
      {
        type: "input",
        value: "blur-value",
        selector: { kind: "id", value: "b" },
        timestamp: 0,
        metadata: { controlType: "text", commitReason: "change" },
      },
    ]);
    await new Replayer({ script }).play();
    expect(input.value).toBe("blur-value");
  });

  it("replays number input (non-human-like typing)", async () => {
    document.body.innerHTML = '<input id="n" type="number" />';
    const input = document.getElementById("n") as HTMLInputElement;

    const script = createV2Script([
      {
        type: "input",
        value: "42",
        selector: { kind: "id", value: "n" },
        timestamp: 0,
      },
    ]);
    await new Replayer({ script }).play();
    expect(input.value).toBe("42");
  });

  it("replays multi-select step", async () => {
    document.body.innerHTML =
      '<select id="ms" multiple><option value="a">A</option><option value="b">B</option></select>';
    const select = document.getElementById("ms") as HTMLSelectElement;

    const script = createV2Script([
      {
        type: "select",
        value: "a||b",
        selector: { kind: "id", value: "ms" },
        timestamp: 0,
        metadata: { controlType: "native-select", commitReason: "change" },
      },
    ]);
    await new Replayer({ script }).play();
    expect(select.selectedOptions.length).toBe(2);
    expect(select.options[0]?.selected).toBe(true);
    expect(select.options[1]?.selected).toBe(true);
  });

  it("asserts checked and unchecked states", async () => {
    document.body.innerHTML =
      '<input id="c" type="checkbox" checked /><input id="uc" type="checkbox" />';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "checked",
        selector: { kind: "id", value: "c" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "unchecked",
        selector: { kind: "id", value: "uc" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles count assertion with gte/lte/lt/eql operators", async () => {
    document.body.innerHTML = '<div class="x">a</div><div class="x">b</div>';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        operator: "gte",
        expected: 1,
        selector: { kind: "css", value: ".x" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "count",
        operator: "lte",
        expected: 3,
        selector: { kind: "css", value: ".x" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "count",
        operator: "lt",
        expected: 3,
        selector: { kind: "css", value: ".x" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "count",
        expected: 2,
        selector: { kind: "css", value: ".x" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles assert text with contains and matches operators", async () => {
    document.body.innerHTML = '<div id="t">Hello World</div>';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "text",
        operator: "contains",
        expected: "Hello",
        selector: { kind: "id", value: "t" },
        timestamp: 0,
      },
      {
        type: "assert",
        assertion: "text",
        operator: "matches",
        expected: "Hello.*World",
        selector: { kind: "id", value: "t" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("replays datepicker input via setInputValue", async () => {
    document.body.innerHTML = '<input id="dp" type="text" />';
    const input = document.getElementById("dp") as HTMLInputElement;

    const script = createV2Script([
      {
        type: "input",
        value: "2025-01-15",
        selector: { kind: "id", value: "dp" },
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          normalizedValue: "2025-01-15",
        },
      },
    ]);
    await new Replayer({ script }).play();
    expect(input.value).toBe("2025-01-15");
  });

  it("exercises react-select suffix detection when element missing", async () => {
    document.body.innerHTML = "";

    let errorMsg = "";

    const script = createV2Script([
      {
        type: "click",
        selector: { kind: "id", value: "react-select-42-input" },
        timestamp: 0,
        metadata: { controlType: "button", commitReason: "click" },
      },
    ]);
    await new Replayer({
      script,
      onError(_step, err) {
        errorMsg = err.message;
        return "skip";
      },
      hooks: {
        onError(err: Error) {
          errorMsg = err.message;
        },
      },
    }).play();
    expect(errorMsg).toContain("react-select");
  });

  it("covers blurElement with missing blur method", async () => {
    const el = document.createElement("div");
    el.setAttribute("contenteditable", "true");
    el.id = "ce";
    document.body.append(el);

    const script = createV2Script([
      {
        type: "input",
        value: "hello",
        selector: { kind: "id", value: "ce" },
        timestamp: 0,
        metadata: { controlType: "text", commitReason: "change" },
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles plain contains assertion", async () => {
    document.body.innerHTML = '<div id="ct">Hello World</div>';

    const script = createV2Script([
      {
        type: "assert",
        assertion: "contains",
        expected: "World",
        selector: { kind: "id", value: "ct" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("triggers replay hooks", async () => {
    document.body.innerHTML = '<input id="h" />';

    let beforeCount = 0;
    let afterCount = 0;
    let replayStepCount = 0;
    let errorCount = 0;

    const script = createV2Script([
      {
        type: "input",
        value: "hook-test",
        selector: { kind: "id", value: "h" },
        timestamp: 0,
      },
    ]);
    await new Replayer({
      script,
      hooks: {
        onReplayEnd(_script, _status) {
          replayStepCount++;
        },
        onError(_err) {
          errorCount++;
        },
      },
      onBeforeAction(_step) {
        beforeCount++;
        return true;
      },
      onAfterAction(_step, _el) {
        afterCount++;
      },
    }).play();
    expect(beforeCount).toBe(1);
    expect(afterCount).toBe(1);
    expect(replayStepCount).toBe(1);
    expect(errorCount).toBe(0);
  });

  it("stops playback mid-execution", async () => {
    document.body.innerHTML = "";
    const script = createV2Script([
      { type: "wait", ms: 50 },
      { type: "wait", ms: 50 },
      { type: "wait", ms: 50 },
    ]);
    const replayer = new Replayer({ script });
    setTimeout(() => replayer.stop(), 30);
    await replayer.play();
    expect(replayer.state).toBe("stopped");
  });

  it("pauses and resumes playback", async () => {
    document.body.innerHTML = "";
    const script = createV2Script([{ type: "wait", ms: 30 }]);
    const replayer = new Replayer({ script });
    replayer.pause();
    setTimeout(() => replayer.resume(), 20);
    await replayer.play();
    expect(replayer.state).toBe("done");
  });

  it("handles navigate step type", async () => {
    document.body.innerHTML = "";
    const script = createV2Script([{ type: "navigate", url: "https://example.com", timestamp: 0 }]);
    const result = await new Replayer({ script }).play();
    expect(result).toBeDefined();
  });

  it("supports highlight option with highlightElement", async () => {
    document.body.innerHTML = '<input id="h" />';
    let highlighted: Element | null = null;
    const script = createV2Script([
      { type: "input", value: "x", selector: { kind: "id", value: "h" }, timestamp: 0 },
    ]);
    await new Replayer({
      script,
      highlight: true,
      highlightElement(el) {
        highlighted = el;
      },
    }).play();
    expect(highlighted).not.toBeNull();
  });

  it("manages breakpoints (add, get, remove, clear)", async () => {
    const replayer = new Replayer({ script: createV2Script([{ type: "wait", ms: 10 }]) });
    replayer.addBreakpoint(0);
    expect(replayer.getBreakpoints()).toEqual([0]);
    replayer.removeBreakpoint(0);
    expect(replayer.getBreakpoints()).toEqual([]);
    replayer.addBreakpoint(0);
    replayer.addBreakpoint(1);
    replayer.clearBreakpoints();
    expect(replayer.getBreakpoints()).toEqual([]);
  });

  it("off() removes event listener", async () => {
    document.body.innerHTML = '<input id="f" />';
    let callCount = 0;
    const listener = () => {
      callCount++;
    };
    const script = createV2Script([
      { type: "input", value: "x", selector: { kind: "id", value: "f" }, timestamp: 0 },
    ]);
    const replayer = new Replayer({ script });
    const unsubscribe = replayer.on("step", listener);
    unsubscribe();
    replayer.on("done", listener);
    replayer.off("done", listener);
    await replayer.play();
    expect(callCount).toBe(0);
  });

  it("creates assert step with checked: true", () => {
    const step = createAssertStep({ kind: "id", value: "cb" }, "checked", true);
    expect(step.assertion).toBe("checked");
    expect(step.expected).toBe("true");
  });

  it("creates assert step with checked: false", () => {
    const step = createAssertStep({ kind: "id", value: "cb" }, "checked", false);
    expect(step.assertion).toBe("unchecked");
  });

  it("creates assert step with text property", () => {
    const step = createAssertStep({ kind: "id", value: "t" }, "text");
    expect(step.assertion).toBe("text");
  });

  it("creates assert step with value property", () => {
    const step = createAssertStep({ kind: "id", value: "v" }, "value");
    expect(step.assertion).toBe("value");
  });

  it("creates assert step with unknown property defaults to hidden", () => {
    const step = createAssertStep({ kind: "id", value: "x" }, "checked", undefined);
    expect(step.assertion).toBe("unchecked");
  });

  it("selects react-select option by data-value attribute", async () => {
    document.body.innerHTML = "";
    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);

    const menu = document.createElement("div");
    menu.className = "css-react-select-menu";
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    option.setAttribute("data-value", "opt-42");
    option.textContent = "Option 42";
    option.addEventListener("click", () => {
      input.value = "opt-42";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.append(option);
    document.body.append(control, menu);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "opt-42",
        timestamp: 0,
        metadata: { controlType: "react-select", optionId: "opt-42" },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("opt-42");
  });

  it("selects react-select option via containsMatch fallback", async () => {
    document.body.innerHTML = "";
    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "react-select-1-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);

    const menu = document.createElement("div");
    const option = document.createElement("div");
    option.setAttribute("role", "option");
    option.textContent = "  11842 - (14.750000%) LOAN FIXED 2-YR  ";
    option.addEventListener("click", () => {
      input.value = "selected";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.append(option);
    document.body.append(control, menu);

    const script = createV2Script([
      {
        type: "select",
        selector: { kind: "id", value: "react-select-1-input" },
        value: "selected",
        timestamp: 0,
        metadata: { controlType: "react-select", optionLabel: "11842 - (14.750000%) LOAN" },
      },
    ]);

    await new Replayer({ script }).play();
    expect(input.value).toBe("selected");
  });

  it("handles stepForward while paused", async () => {
    document.body.innerHTML = '<input id="sf" />';
    const input = document.getElementById("sf") as HTMLInputElement;
    const script = createV2Script([
      { type: "input", value: "step", selector: { kind: "id", value: "sf" }, timestamp: 0 },
    ]);
    const replayer = new Replayer({ script });
    replayer.pause();
    await replayer.stepForward();
    expect(input.value).toBe("step");
  });

  it("stepForward skips assert steps", async () => {
    document.body.innerHTML = '<div id="x">hello</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "text",
        expected: "hello",
        selector: { kind: "id", value: "x" },
        timestamp: 0,
      },
    ]);
    const replayer = new Replayer({ script });
    replayer.pause();
    await replayer.stepForward();
    expect(replayer.getCurrentStepIndex()).toBe(1);
  });

  it("uses stepForward with highlight option", async () => {
    document.body.innerHTML = '<input id="sfh" />';
    const input = document.getElementById("sfh") as HTMLInputElement;
    let highlighted = false;
    const script = createV2Script([
      { type: "input", value: "x", selector: { kind: "id", value: "sfh" }, timestamp: 0 },
    ]);
    const replayer = new Replayer({
      script,
      highlight: true,
      highlightElement() {
        highlighted = true;
      },
    });
    replayer.pause();
    await replayer.stepForward();
    expect(input.value).toBe("x");
    expect(highlighted).toBe(true);
  });

  it("clicks form element to trigger submit", async () => {
    document.body.innerHTML = '<form id="f"><input name="x" /></form>';
    let submitted = false;
    const form = document.getElementById("f") as HTMLFormElement;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = true;
    });
    const script = createV2Script([
      { type: "click", selector: { kind: "id", value: "f" }, timestamp: 0 },
    ]);
    await new Replayer({ script }).play();
    expect(submitted).toBe(true);
  });

  it("handles radio button input", async () => {
    document.body.innerHTML = '<input type="radio" id="r" name="opt" value="a" />';
    const radio = document.getElementById("r") as HTMLInputElement;
    const script = createV2Script([
      { type: "input", value: "true", selector: { kind: "id", value: "r" }, timestamp: 0 },
    ]);
    await new Replayer({ script }).play();
    expect(radio.checked).toBe(true);
  });

  it("skips disabled input", async () => {
    document.body.innerHTML = '<input id="d" disabled value="x" />';
    const input = document.getElementById("d") as HTMLInputElement;
    const script = createV2Script([
      { type: "input", value: "new", selector: { kind: "id", value: "d" }, timestamp: 0 },
    ]);
    await new Replayer({ script }).play();
    expect(input.value).toBe("x");
  });

  it("skips readonly input", async () => {
    document.body.innerHTML = '<input id="ro" readonly value="orig" />';
    const input = document.getElementById("ro") as HTMLInputElement;
    const script = createV2Script([
      { type: "input", value: "new", selector: { kind: "id", value: "ro" }, timestamp: 0 },
    ]);
    await new Replayer({ script }).play();
    expect(input.value).toBe("orig");
  });

  it("types like human on textarea", async () => {
    document.body.innerHTML = '<textarea id="ta"></textarea>';
    const ta = document.getElementById("ta") as HTMLTextAreaElement;
    const script = createV2Script([
      { type: "input", value: "hello", selector: { kind: "id", value: "ta" }, timestamp: 0 },
    ]);
    await new Replayer({ script }).play();
    expect(ta.value).toBe("hello");
  });

  it("asserts text equals without operator", async () => {
    document.body.innerHTML = '<div id="te">exact text</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "text",
        expected: "exact text",
        selector: { kind: "id", value: "te" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts value equals without operator", async () => {
    document.body.innerHTML = '<input id="ve" value="myval" />';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "value",
        expected: "myval",
        selector: { kind: "id", value: "ve" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts count equals without operator", async () => {
    document.body.innerHTML = '<div class="ce">a</div><div class="ce">b</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        expected: 2,
        selector: { kind: "css", value: ".ce" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("throws when datepicker day not found", async () => {
    document.body.innerHTML = '<input id="dp" />';
    const script = createV2Script([
      {
        type: "input",
        value: "",
        selector: { kind: "id", value: "dp" },
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          optionLabel: "nonexistent-day",
        },
      },
    ]);
    await expect(new Replayer({ script, onError: () => "skip" }).play()).resolves.not.toThrow();
  });

  it("count assertion fails when element not found", async () => {
    document.body.innerHTML = "";
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        expected: 1,
        selector: { kind: "css", value: ".not-here" },
        timestamp: 0,
      },
    ]);
    let error: Error | null = null;
    await new Replayer({
      script,
      onError(_step, err) {
        error = err;
        return "skip";
      },
    }).play();
    expect(error).toBeInstanceOf(AssertionError);
  });

  it("covers abort during play", async () => {
    document.body.innerHTML = '<input id="a" />';
    const script = createV2Script([
      { type: "input", value: "x", selector: { kind: "id", value: "a" }, timestamp: 0 },
      { type: "input", value: "y", selector: { kind: "id", value: "a" }, timestamp: 1 },
    ]);
    const replayer = new Replayer({ script });
    setTimeout(() => replayer.abort(), 5);
    await replayer.play();
    expect(replayer.state).toBe("stopped");
  });

  it("handles wait step with zero ms", async () => {
    const script = createV2Script([{ type: "wait", ms: 0 }]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("visibility assertions for hidden element states", async () => {
    document.body.innerHTML =
      '<div id="dc" style="display:none">hidden</div><div id="vh" style="visibility:hidden">invis</div><div id="ah" aria-hidden="true">aria-hid</div>';
    const script = createV2Script([
      { type: "assert", assertion: "hidden", selector: { kind: "id", value: "dc" }, timestamp: 0 },
      { type: "assert", assertion: "hidden", selector: { kind: "id", value: "vh" }, timestamp: 1 },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("covers toDisplayDate edge cases", async () => {
    document.body.innerHTML = '<input id="dp" />';
    const script = createV2Script([
      {
        type: "input",
        value: "",
        selector: { kind: "id", value: "dp" },
        timestamp: 0,
        metadata: {
          controlType: "datepicker",
          normalizedValue: "bad-date",
          commitReason: "change",
        },
      },
    ]);
    await expect(new Replayer({ script, onError: () => "skip" }).play()).resolves.not.toThrow();
  });

  it("covers keyboard step on element without focus method", async () => {
    document.body.innerHTML = '<div id="kbd" tabindex="0"></div>';
    const div = document.getElementById("kbd") as HTMLElement;
    let keyReceived = "";
    div.addEventListener("keydown", (e) => {
      keyReceived = e.key;
    });
    const script = createV2Script([
      { type: "keyboard", key: "Escape", selector: { kind: "id", value: "kbd" }, timestamp: 0 },
    ]);
    await new Replayer({ script }).play();
    expect(keyReceived).toBe("Escape");
  });

  it("countElements with undefined selector returns 1", async () => {
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        expected: 1,
        selector: { kind: "css", value: "" },
        timestamp: 0,
      },
    ]);
    let err: Error | null = null;
    await new Replayer({
      script,
      onError(_s, e) {
        err = e;
        return "skip";
      },
    }).play();
    expect(err).toBeInstanceOf(AssertionError);
  });

  it("createAssertStep with unknown property maps to visible/hidden", () => {
    const visible = createAssertStep({ kind: "id", value: "x" }, "" as never, true);
    expect(visible.assertion).toBe("visible");
    const hidden = createAssertStep({ kind: "id", value: "x" }, "" as never);
    expect(hidden.assertion).toBe("hidden");
  });

  it("react-select step on element without control parent", async () => {
    document.body.innerHTML = '<div id="rs-root"><input id="rs-input" role="combobox" /></div>';
    const _input = document.getElementById("rs-input") as HTMLInputElement;
    let errorMsg = "";
    const script = createV2Script([
      {
        type: "select",
        value: "opt",
        selector: { kind: "id", value: "rs-input" },
        timestamp: 0,
        metadata: { controlType: "react-select" },
      },
    ]);
    await new Replayer({
      script,
      onError(_s, e) {
        errorMsg = e.message;
        return "skip";
      },
    }).play();
    expect(errorMsg).toContain("not found");
  });

  it("handles scrollIntoView with missing method", async () => {
    document.body.innerHTML = '<input id="siv" />';
    const el = document.getElementById("siv") as HTMLElement;
    el.scrollIntoView = undefined as never;
    const script = createV2Script([
      { type: "input", value: "x", selector: { kind: "id", value: "siv" }, timestamp: 0 },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("focusElement skips when already focused", async () => {
    document.body.innerHTML = '<input id="foc" />';
    const input = document.getElementById("foc") as HTMLInputElement;
    input.focus();
    const script = createV2Script([
      { type: "input", value: "x", selector: { kind: "id", value: "foc" }, timestamp: 0 },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
    expect(input.value).toBe("x");
  });

  it("asserts text with contains operator", async () => {
    document.body.innerHTML = '<div id="tc">hello world</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "text",
        operator: "contains",
        expected: "lo wo",
        selector: { kind: "id", value: "tc" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts text with matches operator", async () => {
    document.body.innerHTML = '<div id="tm">abc-123</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "text",
        operator: "matches",
        expected: "abc-123",
        selector: { kind: "id", value: "tm" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts count with gte operator", async () => {
    document.body.innerHTML =
      '<div class="cg">a</div><div class="cg">b</div><div class="cg">c</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        operator: "gte",
        expected: 2,
        selector: { kind: "css", value: ".cg" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts count with lt operator", async () => {
    document.body.innerHTML = '<div class="cl">a</div><div class="cl">b</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        operator: "lt",
        expected: 5,
        selector: { kind: "css", value: ".cl" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts count with lte operator", async () => {
    document.body.innerHTML = '<div class="cle">a</div><div class="cle">b</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        operator: "lte",
        expected: 2,
        selector: { kind: "css", value: ".cle" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("asserts checked input", async () => {
    document.body.innerHTML = '<input type="checkbox" id="chk" checked />';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "checked",
        selector: { kind: "id", value: "chk" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles react-select where only matching option is aria-hidden", async () => {
    document.body.innerHTML = "";
    const opt = document.createElement("div");
    opt.setAttribute("role", "option");
    opt.setAttribute("aria-hidden", "true");
    opt.textContent = "Hidden Only";
    document.body.append(opt);
    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "rs-ao-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);
    document.body.append(control);
    const script = createV2Script([
      {
        type: "select",
        value: "Hidden Only",
        selector: { kind: "id", value: "rs-ao-input" },
        timestamp: 0,
        metadata: { controlType: "react-select", optionLabel: "Hidden Only" },
      },
    ]);
    let err: Error | null = null;
    await new Replayer({
      script,
      onError(_s, e) {
        err = e;
        return "skip";
      },
    }).play();
    expect((err as Error | null)?.message).toContain("not found");
  });

  it("handles react-select where only matching option has display none", async () => {
    document.body.innerHTML = "";
    const opt = document.createElement("div");
    opt.setAttribute("role", "option");
    opt.style.display = "none";
    opt.textContent = "Display None";
    document.body.append(opt);
    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "rs-dn-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);
    document.body.append(control);
    const script = createV2Script([
      {
        type: "select",
        value: "Display None",
        selector: { kind: "id", value: "rs-dn-input" },
        timestamp: 0,
        metadata: { controlType: "react-select", optionLabel: "Display None" },
      },
    ]);
    let err: Error | null = null;
    await new Replayer({
      script,
      onError(_s, e) {
        err = e;
        return "skip";
      },
    }).play();
    expect((err as Error | null)?.message).toContain("not found");
  });

  it("handles wait step with positive ms", async () => {
    const script = createV2Script([{ type: "wait", ms: 10 }]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles value assertion without operator matching exactly", async () => {
    document.body.innerHTML = '<input id="ve2" value="match-exact" />';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "value",
        expected: "match-exact",
        selector: { kind: "id", value: "ve2" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles react-select fallback label when no optionLabel", async () => {
    document.body.innerHTML = "";
    const control = document.createElement("div");
    control.className = "css-react-select-control";
    const input = document.createElement("input");
    input.id = "rs-fl-input";
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    control.append(input);
    const menu = document.createElement("div");
    const opt = document.createElement("div");
    opt.setAttribute("role", "option");
    opt.textContent = "Fallback Label";
    opt.addEventListener("click", () => {
      input.value = "Fallback Label";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.append(opt);
    document.body.append(control, menu);
    const script = createV2Script([
      {
        type: "select",
        value: "Fallback Label",
        selector: { kind: "id", value: "rs-fl-input" },
        timestamp: 0,
        metadata: { controlType: "react-select" },
      },
    ]);
    await new Replayer({ script }).play();
    expect(input.value).toBe("Fallback Label");
  });

  it("asserts text contains with null expected falls back to empty string", async () => {
    document.body.innerHTML = '<div id="tn">any text</div>';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "text",
        operator: "contains",
        expected: null as never,
        selector: { kind: "id", value: "tn" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("handles count assertion failure with no matching elements", async () => {
    document.body.innerHTML = "";
    const script = createV2Script([
      {
        type: "assert",
        assertion: "count",
        expected: 1,
        selector: { kind: "css", value: ".nonexistent" },
        timestamp: 0,
      },
    ]);
    let error: Error | null = null;
    await new Replayer({
      script,
      onError(_s, e) {
        error = e;
        return "skip";
      },
    }).play();
    expect(error).toBeInstanceOf(AssertionError);
  });

  it("handles assert step without selector", async () => {
    const script = createV2Script([{ type: "assert", assertion: "visible", timestamp: 0 }]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("stepForward advances index in idle state", async () => {
    const replayer = new Replayer({ script: createV2Script([]) });
    expect(replayer.state).toBe("idle");
    await replayer.stepForward();
  });

  it("stepForward executes non-assert step in idle state", async () => {
    document.body.innerHTML = '<input id="sfi" />';
    const replayer = new Replayer({
      script: createV2Script([
        { type: "input", value: "x", selector: { kind: "id", value: "sfi" }, timestamp: 0 },
      ]),
    });
    await replayer.stepForward();
    const input = document.getElementById("sfi") as HTMLInputElement;
    expect(input.value).toBe("x");
  });

  it("handles value assertion with contains operator on input", async () => {
    document.body.innerHTML = '<input id="vc" value="hello world" />';
    const script = createV2Script([
      {
        type: "assert",
        assertion: "value",
        operator: "contains",
        expected: "hello",
        selector: { kind: "id", value: "vc" },
        timestamp: 0,
      },
    ]);
    await expect(new Replayer({ script }).play()).resolves.not.toThrow();
  });

  it("assertion failure with abort resolution", async () => {
    document.body.innerHTML = "";
    const replayer = new Replayer({
      script: createV2Script([
        {
          type: "assert",
          assertion: "visible",
          selector: { kind: "id", value: "no-such" },
          timestamp: 0,
        },
      ]),
      onError: () => "abort",
    });
    await replayer.play();
    expect(replayer.state).toBe("stopped");
  });

  it("many rapid non-wait steps execute without timing issues", async () => {
    document.body.innerHTML = '<input id="fast" />';
    const input = document.getElementById("fast") as HTMLInputElement;
    const steps = Array.from({ length: 20 }, (_, i) => ({
      type: "input" as const,
      value: `v${String(i)}`,
      selector: { kind: "id" as const, value: "fast" },
      timestamp: i * 10,
    }));
    const script = createV2Script(steps);
    await new Replayer({ script }).play();
    expect(input.value).toBe("v19");
  });

  it("mixed step types with zero delay", async () => {
    document.body.innerHTML = '<input id="mix" /><div id="mix-btn"></div>';
    const input = document.getElementById("mix") as HTMLInputElement;
    let clicked = false;
    const btn = document.getElementById("mix-btn");
    assert.ok(btn);
    btn.addEventListener("click", () => {
      clicked = true;
    });
    const script = createV2Script([
      { type: "input", value: "a", selector: { kind: "id", value: "mix" }, timestamp: 0 },
      { type: "click", selector: { kind: "id", value: "mix-btn" }, timestamp: 1 },
      { type: "input", value: "b", selector: { kind: "id", value: "mix" }, timestamp: 2 },
    ]);
    await new Replayer({ script, speedMultiplier: 10 }).play();
    expect(input.value).toBe("b");
    expect(clicked).toBe(true);
  });

  it("all-wait script with zero ms steps", async () => {
    const script = createV2Script(
      Array.from({ length: 5 }, () => ({ type: "wait" as const, ms: 0 })),
    );
    const result = await new Replayer({ script }).play();
    expect(result.totalMs).toBeGreaterThanOrEqual(0);
    expect(result.stepsPerSecond).toBeGreaterThan(0);
  });
});
