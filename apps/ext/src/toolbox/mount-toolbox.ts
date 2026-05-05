import type { SelectorTypePriority } from "kazu-fira";
import { type AssertionProperty, createAssertStep, type ReplayPerformanceResult } from "kazu-fira";
import {
  deleteStoredSession,
  readStoredSessions,
  saveStoredSession,
  updateStoredSession,
} from "../cli/recording-store.js";
import type { StoredSessionV2 } from "../session-types.js";
import { createToolboxCoreFacade } from "./core-facade.js";
import { type LogLevel, LogManager } from "./log-manager.js";
import { ICONS, TOOLBOX_HTML } from "./toolbox-html.js";
import {
  escapeHtml,
  formatRelativeDate,
  formatTime,
  injectFontLink,
  requireElement,
  scanFieldCount,
  sessionLabel,
  toSelectorStrategy,
} from "./toolbox-utils.js";

const MOUNT_ATTR = "data-toolbox-mounted";
const ROOT_ID = "__toolbox-root";

type ToolboxState = {
  mode: "simple" | "advanced";
  panelCollapsed: Record<string, boolean>;
  fabOpen: boolean;
  currentSessionId: string;
  renamingId: string;
  runningSessionId: string;
  replayPaused: boolean;
  currentStepIndex: number;
  lastRunLabel: string;
  errorCount: number;
  lastReplay: ReplayPerformanceResult | null;
  logFilter: LogLevel | "all";
  logAutoScroll: boolean;
  replaySpeed: number;
  enableVariables: boolean;
  customVariables: Record<string, string>;
  activeDataDriven: boolean;
  csvData: Record<string, string>[] | null;
  perStepResults: Record<number, { duration: number; success: boolean }>;
};

type ToolboxElements = {
  fab: HTMLElement;
  toolboxWrap: HTMLElement;
  modeSimple: HTMLButtonElement;
  modeAdv: HTMLButtonElement;
  stateBadge: HTMLElement;
  stateDot: HTMLElement;
  stateText: HTMLElement;
  count: HTMLElement;
  sessionsCount: HTMLElement;
  sessionsCountLabel: HTMLElement;
  errors: HTMLElement;
  selName: HTMLElement;
  selRun: HTMLButtonElement;
  selBar: HTMLElement;
  stepList: HTMLElement;
  progressFill: HTMLElement;
  progressLabel: HTMLElement;
  progressCounter: HTMLElement;
  record: HTMLButtonElement;
  stop: HTMLButtonElement;
  run: HTMLButtonElement;
  pause: HTMLButtonElement;
  step: HTMLButtonElement;
  exportBtn: HTMLButtonElement;
  assertBtn: HTMLButtonElement;
  scan: HTMLButtonElement;
  save: HTMLButtonElement;
  newSession: HTMLButtonElement;
  sessionsGrid: HTMLElement;
  chevSessions: HTMLElement;
  chevProgress: HTMLElement;
  chevSteps: HTMLElement;
  chevLog: HTMLElement;
  chevAdvConfig: HTMLElement;
  bodySessions: HTMLElement;
  bodyProgress: HTMLElement;
  bodySteps: HTMLElement;
  bodyLog: HTMLElement;
  bodyAdvConfig: HTMLElement;
  advCol: HTMLElement;
  assertModal: HTMLElement;
  assertSelector: HTMLInputElement;
  assertProperty: HTMLSelectElement;
  assertExpected: HTMLInputElement;
  assertHint: HTMLElement;
  assertError: HTMLElement;
  assertCancel: HTMLButtonElement;
  assertApply: HTMLButtonElement;
  systemLogEntries: HTMLElement;
  selectorChips: NodeListOf<HTMLButtonElement>;
  speedSlider: HTMLInputElement;
  speedVal: HTMLElement;
  varToggle: HTMLButtonElement;
  csvInput: HTMLTextAreaElement;
  csvSummary: HTMLElement;
  csvRun: HTMLButtonElement;
  csvUpload: HTMLButtonElement;
  csvFile: HTMLInputElement;
  ddResult: HTMLElement;
  assertResultsSection: HTMLElement;
  assertList: HTMLElement;
  toastContainer: HTMLElement;
  varEditor: HTMLElement;
  varRows: HTMLElement;
  varAddBtn: HTMLButtonElement;
};

const cleanupMap = new WeakMap<
  ShadowRoot,
  { observer: MutationObserver | null; scanTimer: number }
>();

export function unmountToolbox(): void {
  const host = document.getElementById(ROOT_ID);
  if (!host?.shadowRoot) return;

  const refs = cleanupMap.get(host.shadowRoot);
  if (refs) {
    refs.observer?.disconnect();
    window.clearTimeout(refs.scanTimer);
  }
  cleanupMap.delete(host.shadowRoot);

  host.remove();
  document.documentElement.removeAttribute(MOUNT_ATTR);

  if (typeof window.__kazuFiraToolboxMounted !== "undefined") {
    window.__kazuFiraToolboxMounted = false;
  }
}

declare global {
  interface Window {
    __kazuFiraToolboxMounted?: boolean;
  }
}

export function mountToolbox(storage: Storage = localStorage): void {
  if (document.documentElement.getAttribute(MOUNT_ATTR) === "true") {
    return;
  }
  document.documentElement.setAttribute(MOUNT_ATTR, "true");

  const host = document.createElement("div");
  host.id = ROOT_ID;
  document.body.appendChild(host);
  host.style.all = "initial";

  const shadow = host.attachShadow({ mode: "open" });
  injectFontLink(shadow);
  shadow.innerHTML = TOOLBOX_HTML;

  const elements: ToolboxElements = {
    fab: requireElement(shadow, "#toolbox-fab"),
    toolboxWrap: requireElement(shadow, "#toolbox-wrap"),
    modeSimple: requireElement(shadow, "#toolbox-mode-simple"),
    modeAdv: requireElement(shadow, "#toolbox-mode-adv"),
    stateBadge: requireElement(shadow, "#toolbox-state-badge"),
    stateDot: requireElement(shadow, "#toolbox-state-dot"),
    stateText: requireElement(shadow, "#toolbox-state-text"),
    count: requireElement(shadow, "#toolbox-count"),
    sessionsCount: requireElement(shadow, "#toolbox-sessions-count"),
    sessionsCountLabel: requireElement(shadow, "#toolbox-session-count-label"),
    errors: requireElement(shadow, "#toolbox-errors"),
    selName: requireElement(shadow, "#toolbox-sel-name"),
    selRun: requireElement(shadow, "#toolbox-sel-run"),
    selBar: requireElement(shadow, "#toolbox-selected-bar"),
    stepList: requireElement(shadow, "#toolbox-step-list"),
    progressFill: requireElement(shadow, "#toolbox-progress-fill"),
    progressLabel: requireElement(shadow, "#toolbox-progress-label"),
    progressCounter: requireElement(shadow, "#toolbox-progress-counter"),
    record: requireElement(shadow, "#toolbox-record"),
    stop: requireElement(shadow, "#toolbox-stop"),
    run: requireElement(shadow, "#toolbox-run"),
    pause: requireElement(shadow, "#toolbox-pause"),
    step: requireElement(shadow, "#toolbox-step"),
    exportBtn: requireElement(shadow, "#toolbox-export"),
    assertBtn: requireElement(shadow, "#toolbox-assert"),
    scan: requireElement(shadow, "#toolbox-scan"),
    save: requireElement(shadow, "#toolbox-save"),
    newSession: requireElement(shadow, "#toolbox-new-session"),
    sessionsGrid: requireElement(shadow, "#toolbox-sessions-grid"),
    chevSessions: requireElement(shadow, "#chev-p-sessions"),
    chevProgress: requireElement(shadow, "#chev-p-progress"),
    chevSteps: requireElement(shadow, "#chev-p-steps"),
    chevLog: requireElement(shadow, "#chev-p-log"),
    chevAdvConfig: requireElement(shadow, "#chev-p-adv-config"),
    bodySessions: requireElement(shadow, "#body-p-sessions"),
    bodyProgress: requireElement(shadow, "#body-p-progress"),
    bodySteps: requireElement(shadow, "#body-p-steps"),
    bodyLog: requireElement(shadow, "#body-p-log"),
    bodyAdvConfig: requireElement(shadow, "#body-p-adv-config"),
    advCol: requireElement(shadow, "#adv-col"),
    assertModal: requireElement(shadow, "#toolbox-assert-modal"),
    assertSelector: requireElement(shadow, "#toolbox-assert-selector"),
    assertProperty: requireElement(shadow, "#toolbox-assert-property"),
    assertExpected: requireElement(shadow, "#toolbox-assert-expected"),
    assertHint: requireElement(shadow, "#toolbox-assert-hint"),
    assertError: requireElement(shadow, "#toolbox-assert-error"),
    assertCancel: requireElement(shadow, "#toolbox-assert-cancel"),
    assertApply: requireElement(shadow, "#toolbox-assert-apply"),
    systemLogEntries: requireElement(shadow, "#toolbox-log-entries"),
    selectorChips: shadow.querySelectorAll<HTMLButtonElement>("#toolbox-selector-chips .chip"),
    speedSlider: requireElement(shadow, "#toolbox-speed-slider"),
    speedVal: requireElement(shadow, "#toolbox-speed-val"),
    varToggle: requireElement(shadow, "#toolbox-var-toggle"),
    csvInput: requireElement(shadow, "#toolbox-csv-input"),
    csvSummary: requireElement(shadow, "#toolbox-csv-summary"),
    csvRun: requireElement(shadow, "#toolbox-csv-run"),
    csvUpload: requireElement(shadow, "#toolbox-csv-upload"),
    csvFile: requireElement(shadow, "#toolbox-csv-file"),
    ddResult: requireElement(shadow, "#toolbox-dd-result"),
    assertResultsSection: requireElement(shadow, "#toolbox-assert-results-section"),
    assertList: requireElement(shadow, "#toolbox-assert-list"),
    toastContainer: requireElement(shadow, "#toolbox-toast-container"),
    varEditor: requireElement(shadow, "#toolbox-var-editor"),
    varRows: requireElement(shadow, "#toolbox-var-rows"),
    varAddBtn: requireElement(shadow, "#toolbox-var-add"),
  };

  const core = createToolboxCoreFacade();
  const logManager = new LogManager();
  const state: ToolboxState = {
    mode: "simple",
    panelCollapsed: {},
    fabOpen: false,
    currentSessionId: "",
    renamingId: "",
    runningSessionId: "",
    replayPaused: false,
    currentStepIndex: -1,
    lastRunLabel: "Never",
    errorCount: 0,
    lastReplay: null,
    logFilter: "all",
    logAutoScroll: true,
    replaySpeed: 1,
    enableVariables: false,
    customVariables: {},
    activeDataDriven: false,
    csvData: null as Record<string, string>[] | null,
    perStepResults: {},
  };
  let observer: MutationObserver | null = null;
  let scanTimer = 0;

  const getSessions = (): StoredSessionV2[] => readStoredSessions(storage);

  const setStatus = (status: "idle" | "recording" | "running"): void => {
    elements.stateText.textContent =
      status === "recording" ? "Recording" : status === "running" ? "Running" : "Idle";
    const isRecording = status === "recording";
    elements.stateDot.classList.toggle("recording", isRecording);
    elements.stateBadge.classList.toggle("recording", isRecording);
    elements.fab.classList.toggle("recording", isRecording);
  };

  const updateButtons = (): void => {
    const hasSelectedSession = Boolean(
      state.currentSessionId &&
        getSessions().some((session) => session.id === state.currentSessionId),
    );
    const anyRunning = Boolean(state.runningSessionId) || state.activeDataDriven;
    elements.record.disabled = core.isRecording() || anyRunning;
    elements.stop.disabled = !core.isRecording() && !anyRunning;
    elements.run.disabled = core.isRecording() || state.activeDataDriven;
    elements.pause.disabled = !state.runningSessionId;
    const pauseSpan = elements.pause.querySelector("span");
    if (pauseSpan) pauseSpan.textContent = state.replayPaused ? "Resume" : "Pause";
    elements.step.disabled = !state.runningSessionId || !state.replayPaused;
    elements.exportBtn.disabled = core.isRecording() || anyRunning || !hasSelectedSession;
    elements.assertBtn.disabled = core.isRecording() || anyRunning || !hasSelectedSession;
    elements.scan.disabled = core.isRecording();
    elements.save.disabled = !hasSelectedSession;
    elements.newSession.disabled = core.isRecording() || anyRunning;
  };

  const refreshScan = (): void => {
    elements.count.textContent = String(scanFieldCount());
    elements.errors.textContent = String(state.errorCount);
  };

  const renderSystemLogs = (): void => {
    const entries = logManager.getFiltered(state.logFilter);
    if (entries.length === 0) {
      elements.systemLogEntries.innerHTML = `<div class="log-entry" style="color:var(--text-3);font-size:11px;text-align:center;padding:16px 8px;font-family:var(--font-ui);display:block">No log entries yet</div>`;
      return;
    }
    elements.systemLogEntries.innerHTML = entries
      .map((e) => {
        const cls = e.level === "info" ? "info" : e.level;
        return `<div class="log-entry ${cls}" data-level="${e.level}">
        <span class="log-time">${formatTime(e.ts)}</span>
        <span class="log-lvl ${cls}">${e.level}</span>
        <span class="log-msg">${escapeHtml(e.message)}</span>
      </div>`;
      })
      .join("");
    if (state.logAutoScroll) {
      elements.systemLogEntries.scrollTop = elements.systemLogEntries.scrollHeight;
    }
  };

  const setLogFilter = (level: LogLevel | "all"): void => {
    state.logFilter = level;
    const tabs = shadow.querySelectorAll<HTMLButtonElement>(".log-tab");
    for (const btn of tabs) {
      btn.classList.toggle("active", btn.dataset["level"] === level);
    }
    renderSystemLogs();
  };

  const renderDetail = (): void => {
    const activeSession =
      getSessions().find((session) => session.id === state.currentSessionId) ?? null;

    if (!activeSession) {
      elements.stepList.innerHTML = `<div class="step-list"><div style="color:var(--text-3);font-size:11px;text-align:center;padding:24px 8px;font-family:var(--font-ui)">Select a session</div></div>`;
      updateButtons();
      return;
    }

    elements.stepList.innerHTML = "";

    if (activeSession.steps.length === 0) {
      elements.stepList.innerHTML = `<div style="color:var(--text-3);font-size:11px;text-align:center;padding:24px 8px;font-family:var(--font-ui)">No steps recorded yet</div>`;
      updateButtons();
      return;
    }

    const pct =
      state.currentStepIndex >= 0 && activeSession.steps.length > 0
        ? Math.round(((state.currentStepIndex + 1) / activeSession.steps.length) * 100)
        : 0;
    elements.progressFill.style.width = `${pct}%`;
    elements.progressLabel.textContent = `${state.currentStepIndex >= 0 ? state.currentStepIndex + 1 : 0} / ${activeSession.steps.length}`;
    elements.progressCounter.textContent = `${state.currentStepIndex >= 0 ? state.currentStepIndex + 1 : 0}/${activeSession.steps.length}`;

    const isPaused = state.runningSessionId === activeSession.id && state.replayPaused;

    activeSession.steps.forEach((step, index) => {
      const row = document.createElement("div");
      let rowClass = "step";

      let numClass = "";
      let textClass = "";

      const stepResult = state.perStepResults[index];

      if (state.runningSessionId === activeSession.id && index < state.currentStepIndex) {
        numClass = stepResult && !stepResult.success ? "err" : "done";
        textClass = "done";
      } else if (state.runningSessionId === activeSession.id && index === state.currentStepIndex) {
        numClass = "active";
        textClass = "active";
      }

      if (stepResult && !stepResult.success) {
        rowClass += " has-err";
      }

      if (isPaused) {
        rowClass += " skipable";
        row.tabIndex = 0;
        row.setAttribute("role", "button");
        row.setAttribute("aria-label", `Skip to step ${index + 1}`);
        row.addEventListener("click", () => {
          core.skipToStep(index);
          state.currentStepIndex = index;
          renderDetail();
        });
        row.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            core.skipToStep(index);
            state.currentStepIndex = index;
            renderDetail();
          }
        });
      }

      const timing = stepResult
        ? `<span class="step-timing ${stepResult.success ? "" : "err"}">${Math.round(stepResult.duration)}ms</span>`
        : "";

      const detail =
        step.type === "wait"
          ? `${step.displayName}`
          : step.type === "navigate"
            ? `${step.displayName}`
            : `${step.displayName} -> ${step.selector}`;

      const typeClass =
        step.type === "click" ||
        step.type === "input" ||
        step.type === "select" ||
        step.type === "keyboard"
          ? step.type
          : "";
      const typeBadge = typeClass ? `<span class="step-type ${typeClass}">${step.type}</span>` : "";

      row.className = rowClass;
      row.innerHTML = `<span class="step-num ${numClass}">${index + 1}</span>${typeBadge}<span class="step-text ${textClass}">${escapeHtml(detail)}</span>${timing}`;
      elements.stepList.appendChild(row);
    });

    updateButtons();
  };

  const renderSessionsGrid = (): void => {
    const sessions = getSessions();
    elements.sessionsGrid.innerHTML = "";
    elements.sessionsCount.textContent = String(sessions.length);
    elements.sessionsCountLabel.textContent = `${sessions.length} recording${sessions.length !== 1 ? "s" : ""}`;

    if (!sessions.some((session) => session.id === state.currentSessionId)) {
      state.currentSessionId = "";
    }

    const activeSession = sessions.find((session) => session.id === state.currentSessionId);
    elements.selBar.classList.toggle("show", Boolean(activeSession));
    elements.selName.textContent = activeSession ? sessionLabel(activeSession) : "Select a session";

    for (const session of sessions) {
      const item = document.createElement("div");
      const isActive = state.currentSessionId === session.id;
      item.className = `session-item${isActive ? " active" : ""}`;
      item.setAttribute("data-session-id", session.id);

      item.innerHTML = `
        <span class="s-dot${isActive ? " active" : ""}"></span>
        <div class="s-info">
          <div class="s-name">${sessionLabel(session)}</div>
          <div class="s-meta">${session.steps.length} steps · ${formatRelativeDate(session.lastRunAt)}</div>
        </div>
        <div class="s-actions">
          <button data-action="rename" title="Rename">${ICONS.edit}</button>
          <button data-action="delete" title="Delete">${ICONS.close}</button>
        </div>`;

      item.addEventListener("click", (event) => {
        const target = event.target as HTMLElement;
        if (target.closest("button")) return;
        state.currentSessionId = state.currentSessionId === session.id ? "" : session.id;
        renderSessionsGrid();
      });

      item.querySelector("[data-action='rename']")?.addEventListener("click", (event) => {
        event.stopPropagation();
        state.renamingId = session.id;
        renderSessionsGrid();
      });

      item.querySelector("[data-action='delete']")?.addEventListener("click", (event) => {
        event.stopPropagation();
        deleteStoredSession(session.id, storage);
        if (state.currentSessionId === session.id) {
          state.currentSessionId = "";
        }
        logManager.info("Session", "deleted session");
        renderSessionsGrid();
      });

      elements.sessionsGrid.appendChild(item);
    }

    renderDetail();
    refreshScan();
  };

  const scheduleScan = (): void => {
    if (scanTimer) {
      window.clearTimeout(scanTimer);
    }
    scanTimer = window.setTimeout(refreshScan, 120);
  };

  const updateAssertHint = (): void => {
    const property = elements.assertProperty.value as AssertionProperty;
    if (property === "visible") {
      elements.assertExpected.placeholder = "not required for visible";
      elements.assertHint.textContent = "Expected is optional for visible assertions.";
      return;
    }
    if (property === "checked") {
      elements.assertExpected.placeholder = "true or false";
      elements.assertHint.textContent = "Use true/false for checked assertions.";
      return;
    }
    elements.assertExpected.placeholder = "expected value";
    elements.assertHint.textContent = "Expected value is optional.";
  };

  const closeAssertModal = (): void => {
    elements.assertModal.classList.remove("open");
  };

  const setAssertError = (message: string): void => {
    elements.assertError.textContent = message;
  };

  const clearAssertError = (): void => {
    elements.assertError.textContent = "";
  };

  const parseAssertionInput = (): {
    selector: string;
    property: AssertionProperty;
    expected: string | boolean | undefined;
  } | null => {
    const selector = elements.assertSelector.value.trim();
    if (!selector) {
      setAssertError("Selector is required.");
      return null;
    }
    const property = elements.assertProperty.value as AssertionProperty;
    const expectedRaw = property === "visible" ? "" : elements.assertExpected.value.trim();
    if (
      property === "checked" &&
      expectedRaw &&
      expectedRaw !== "true" &&
      expectedRaw !== "false"
    ) {
      setAssertError("Checked expects true or false.");
      return null;
    }
    clearAssertError();
    const expected =
      expectedRaw === ""
        ? undefined
        : property === "checked"
          ? expectedRaw === "true"
          : expectedRaw;
    return { selector, property, expected };
  };

  const openAssertModal = (): void => {
    elements.assertSelector.value = "#";
    elements.assertProperty.value = "visible";
    elements.assertExpected.value = "";
    clearAssertError();
    updateAssertHint();
    elements.assertModal.classList.add("open");
    queueMicrotask(() => {
      elements.assertSelector.focus();
      elements.assertSelector.select();
    });
  };

  const runSelectedSession = async (sessionId = state.currentSessionId): Promise<void> => {
    const session = getSessions().find((item) => item.id === sessionId);
    if (!session) {
      logManager.warn("Replay", "no recording to run");
      return;
    }

    state.runningSessionId = session.id;
    state.replayPaused = false;
    state.lastReplay = null;
    state.currentSessionId = session.id;
    state.currentStepIndex = -1;
    state.perStepResults = {};
    setStatus("running");
    updateButtons();
    renderDetail();

    await core.replaySession(session, {
      onStepStart: (index) => {
        state.currentStepIndex = index;
        renderDetail();
      },
      onStepResult: (result) => {
        state.perStepResults[result.index] = {
          duration: result.duration,
          success: result.success,
        };
        renderDetail();
      },
      onError: (message) => {
        state.errorCount += 1;
        logManager.error("Replay", message);
        refreshScan();
      },
      onPause: () => {
        state.replayPaused = true;
        renderDetail();
      },
      onResume: () => {
        state.replayPaused = false;
        renderDetail();
      },
      onComplete: (result) => {
        state.runningSessionId = "";
        state.replayPaused = false;
        state.lastReplay = result;
        state.currentStepIndex = -1;
        state.lastRunLabel = "Just now";
        setStatus("idle");
        updateStoredSession(session.id, (s) => ({ ...s, lastRunAt: Date.now() }), storage);
        renderSessionsGrid();
        logManager.success("Replay", `run complete (${session.steps.length} steps)`);
        logManager.info(
          "Replay",
          `total ${Math.round(result.totalMs)}ms, slow steps ${result.slowSteps.length}`,
        );
        if (result.assertions && result.assertions.length > 0) {
          elements.assertResultsSection.style.display = "block";
          elements.assertList.innerHTML = result.assertions
            .map((a) => {
              let detail = `${a.assertion}`;
              if (a.expected !== undefined) detail += ` = ${a.expected}`;
              detail += ` → ${a.passed ? "PASS" : "FAIL"}`;
              if (a.actual !== undefined) detail += ` (actual: ${a.actual})`;
              const errHtml = a.error
                ? `<span style="color:var(--danger);display:block;font-size:9px">${escapeHtml(a.error)}</span>`
                : "";
              return `<div class="assert-item"><span class="assert-dot ${a.passed ? "pass" : "fail"}"></span><span>${detail}${errHtml}</span></div>`;
            })
            .join("");
          const passed = result.assertions.filter((a) => a.passed).length;
          const total = result.assertions.length;
          logManager.info("Assert", `${passed}/${total} assertions passed`);
        }
      },
    });
  };

  const stopCurrentAction = (): void => {
    if (core.isRecording()) {
      const formatDate = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      const suggestedName = `Recording ${formatDate.format(new Date())}`;
      const session = core.stopRecording(suggestedName);
      if (session) {
        session.id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        saveStoredSession(session, storage);
        state.currentSessionId = session.id;
        logManager.success("Recording", `stopped (${session.steps.length} steps) - auto-saved`);
      } else {
        state.currentSessionId = "";
        logManager.info("Recording", "stopped");
      }
      setStatus("idle");
      renderSessionsGrid();
      return;
    }

    state.runningSessionId = "";
    state.replayPaused = false;
    state.currentStepIndex = -1;
    state.activeDataDriven = false;
    elements.csvRun.disabled = false;
    elements.csvRun.textContent = "▶ Data Run";
    core.stopReplay();
    setStatus("idle");
    renderSessionsGrid();
    logManager.info("Replay", "run stopped");
  };

  const startRecording = (): void => {
    state.currentSessionId = "";
    core.startRecording();
    setStatus("recording");
    updateButtons();
    logManager.info("Recording", "started");
  };

  // Panel collapse
  const panelConfig: Record<string, { body: HTMLElement; chevron: HTMLElement }> = {
    "p-sessions": { body: elements.bodySessions, chevron: elements.chevSessions },
    "p-progress": { body: elements.bodyProgress, chevron: elements.chevProgress },
    "p-steps": { body: elements.bodySteps, chevron: elements.chevSteps },
    "p-log": { body: elements.bodyLog, chevron: elements.chevLog },
    "p-adv-config": { body: elements.bodyAdvConfig, chevron: elements.chevAdvConfig },
  };

  shadow.querySelectorAll<HTMLElement>(".panel-head").forEach((head) => {
    head.addEventListener("click", () => {
      const id = head.dataset["panel"];
      if (!id || !panelConfig[id]) return;
      const collapsed = !state.panelCollapsed[id];
      state.panelCollapsed[id] = collapsed;
      panelConfig[id].body.classList.toggle("collapsed", collapsed);
      panelConfig[id].chevron.classList.toggle("open", !collapsed);
    });
  });

  // FAB toggle
  elements.fab.addEventListener("click", () => {
    state.fabOpen = !state.fabOpen;
    elements.fab.classList.toggle("active", state.fabOpen);
    elements.toolboxWrap.classList.toggle("hidden", !state.fabOpen);
    elements.toolboxWrap.classList.toggle("visible", state.fabOpen);
  });

  // Mode toggle
  elements.modeSimple.addEventListener("click", () => {
    state.mode = "simple";
    elements.modeSimple.classList.add("active");
    elements.modeSimple.setAttribute("aria-checked", "true");
    elements.modeAdv.classList.remove("active");
    elements.modeAdv.setAttribute("aria-checked", "false");
    elements.advCol.classList.remove("show");
  });

  elements.modeAdv.addEventListener("click", () => {
    state.mode = "advanced";
    elements.modeAdv.classList.add("active");
    elements.modeAdv.setAttribute("aria-checked", "true");
    elements.modeSimple.classList.remove("active");
    elements.modeSimple.setAttribute("aria-checked", "false");
    elements.advCol.classList.add("show");
  });

  observer = new MutationObserver(scheduleScan);
  observer.observe(document.body, { childList: true, subtree: true });

  elements.record.addEventListener("click", startRecording);
  elements.stop.addEventListener("click", stopCurrentAction);
  elements.run.addEventListener("click", () => {
    void runSelectedSession();
  });
  elements.pause.addEventListener("click", () => {
    if (!state.runningSessionId) return;
    if (state.replayPaused) {
      core.resumeReplay();
      state.replayPaused = false;
    } else {
      core.pauseReplay();
      state.replayPaused = true;
    }
    updateButtons();
  });
  elements.step.addEventListener("click", async () => {
    if (!state.runningSessionId || !state.replayPaused) return;
    await core.stepReplay();
  });

  elements.selRun.addEventListener("click", () => {
    if (state.currentSessionId) {
      void runSelectedSession(state.currentSessionId);
    }
  });

  // Selector type priority chips
  const activeSelectors: string[] = ["css"];
  elements.selectorChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const sel = chip.dataset["selector"];
      if (!sel) return;
      const idx = activeSelectors.indexOf(sel);
      if (idx >= 0) {
        if (activeSelectors.length <= 1) return;
        activeSelectors.splice(idx, 1);
        chip.classList.remove("active");
      } else {
        activeSelectors.push(sel);
        chip.classList.add("active");
      }
      core.setSelectorTypes(activeSelectors as SelectorTypePriority[]);
    });
  });

  // Speed slider
  elements.speedSlider.addEventListener("input", () => {
    const speed = parseFloat(elements.speedSlider.value);
    state.replaySpeed = speed;
    core.setReplaySpeed(speed);
    elements.speedVal.textContent = `${speed}x`;
  });

  // CSV input — parse on input
  const parseCsvInput = (): void => {
    const text = elements.csvInput.value.trim();
    if (!text) {
      state.csvData = null;
      elements.csvSummary.textContent = "";
      elements.csvRun.disabled = true;
      return;
    }
    try {
      const parsed = core.parseCsv(text);
      state.csvData = parsed;
      elements.csvSummary.textContent = `${parsed.length} rows parsed`;
      elements.csvRun.disabled = parsed.length === 0;
    } catch {
      state.csvData = null;
      elements.csvSummary.textContent = "Parse error";
      elements.csvRun.disabled = true;
    }
  };
  elements.csvInput.addEventListener("input", parseCsvInput);

  // CSV file upload
  elements.csvUpload.addEventListener("click", () => elements.csvFile.click());
  elements.csvFile.addEventListener("change", () => {
    const file = elements.csvFile.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      elements.csvInput.value = text;
      parseCsvInput();
      showToast(`Loaded ${file.name}`, "success");
    };
    reader.readAsText(file);
    elements.csvFile.value = "";
  });

  // Data-driven run
  elements.csvRun.addEventListener("click", async () => {
    const session = getSessions().find((s) => s.id === state.currentSessionId);
    if (!session || !state.csvData || state.csvData.length === 0) return;
    state.activeDataDriven = true;
    state.lastReplay = null;
    elements.csvRun.disabled = true;
    elements.csvRun.textContent = "Running…";
    elements.ddResult.innerHTML = "";
    elements.assertResultsSection.style.display = "none";
    updateButtons();
    await core.dataDrivenReplaySession(session, state.csvData, {
      onRunStart: (total) => {
        logManager.info("DataDriven", `starting ${total} runs`);
      },
      onRunComplete: (result, _row, index) => {
        const dot = document.createElement("span");
        dot.className = `dd-stat ${result.success ? "pass" : "fail"}`;
        dot.textContent = `#${index + 1} ${result.success ? "PASS" : "FAIL"} ${Math.round(result.duration)}ms`;
        elements.ddResult.appendChild(dot);
      },
      onFinish: (summary) => {
        state.activeDataDriven = false;
        elements.csvRun.disabled = false;
        elements.csvRun.textContent = "▶ Data Run";
        logManager.info(
          "DataDriven",
          `${summary.passed}/${summary.totalRuns} passed, ${summary.failed} failed`,
        );
        updateButtons();
      },
      onStepStart: () => {},
      onError: (msg) => logManager.error("DataDriven", msg),
    });
  });

  elements.exportBtn.addEventListener("click", async () => {
    const session = getSessions().find((item) => item.id === state.currentSessionId);
    if (!session) {
      logManager.warn("Export", "select a session to export");
      return;
    }
    const code = core.exportSessionToPlaywright(session);
    try {
      await navigator.clipboard.writeText(code);
      logManager.info("Export", "playwright export copied to clipboard");
    } catch {
      const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${sessionLabel(session).replace(/\s+/g, "-").toLowerCase()}.playwright.ts`;
      link.click();
      URL.revokeObjectURL(url);
      logManager.info("Export", "playwright export downloaded");
    }
  });
  elements.assertBtn.addEventListener("click", () => {
    const session = getSessions().find((item) => item.id === state.currentSessionId);
    if (!session) {
      logManager.warn("Assert", "select a saved session first");
      return;
    }
    openAssertModal();
  });

  elements.assertCancel.addEventListener("click", closeAssertModal);
  elements.assertProperty.addEventListener("change", updateAssertHint);
  elements.assertExpected.addEventListener("input", clearAssertError);
  elements.assertSelector.addEventListener("input", clearAssertError);
  elements.assertModal.addEventListener("click", (event) => {
    if (event.target === elements.assertModal) {
      closeAssertModal();
    }
  });
  elements.assertModal.addEventListener("keydown", (event) => {
    if (!elements.assertModal.classList.contains("open")) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeAssertModal();
      return;
    }
    if (event.key === "Enter" && event.target !== elements.assertProperty) {
      event.preventDefault();
      elements.assertApply.click();
    }
  });
  elements.assertApply.addEventListener("click", () => {
    const session = getSessions().find((item) => item.id === state.currentSessionId);
    if (!session) {
      logManager.warn("Assert", "select a saved session first");
      return;
    }

    const parsed = parseAssertionInput();
    if (!parsed) {
      return;
    }
    const { selector, property, expected } = parsed;

    const assertionStep = createAssertStep(toSelectorStrategy(selector), property, expected);
    const displaySuffix = expected !== undefined ? ` = ${String(expected)}` : "";
    const appendedStep = {
      type: "assert" as const,
      scriptStep: assertionStep,
      selector,
      selectors: [selector],
      displayName: `Assert ${property}${displaySuffix}`,
      tagName: "assertion",
      assertion: property,
      expected: expected !== undefined ? String(expected) : undefined,
      ts: assertionStep.timestamp,
    };

    updateStoredSession(
      session.id,
      (current) => ({
        ...current,
        updatedAt: Date.now(),
        steps: [...current.steps, appendedStep],
      }),
      storage,
    );
    logManager.info("Assert", `assert step added (${property})`);
    closeAssertModal();
    renderSessionsGrid();
  });
  elements.scan.addEventListener("click", refreshScan);
  elements.save.addEventListener("click", () => {
    logManager.info("Session", "nothing to save");
  });
  elements.newSession.addEventListener("click", () => {
    const session: StoredSessionV2 = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: "New session",
      origin: location.origin,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      browser: {
        url: location.href,
        userAgent: navigator.userAgent,
      },
      steps: [],
    };
    saveStoredSession(session, storage);
    state.currentSessionId = session.id;
    state.renamingId = session.id;
    renderSessionsGrid();
    logManager.info("Session", "new session created");
  });

  // Log filter buttons
  shadow.querySelectorAll<HTMLButtonElement>(".log-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLogFilter((btn.dataset["level"] as LogLevel | "all") || "all");
    });
  });

  elements.systemLogEntries.addEventListener("scroll", () => {
    const el = elements.systemLogEntries;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 30;
    state.logAutoScroll = atBottom;
  });

  // Toast system
  const showToast = (message: string, level: "success" | "error" | "info"): void => {
    const toast = document.createElement("div");
    toast.className = `toast ${level}`;
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("out");
      setTimeout(() => toast.remove(), 200);
    }, 3000);
  };

  // Wire toast into log manager
  const origInfo = logManager.info.bind(logManager);
  const origSuccess = logManager.success.bind(logManager);
  const origError = logManager.error.bind(logManager);
  logManager.info = (source, msg) => {
    origInfo(source, msg);
    showToast(msg, "info");
  };
  logManager.success = (source, msg) => {
    origSuccess(source, msg);
    showToast(msg, "success");
  };
  logManager.error = (source, msg) => {
    origError(source, msg);
    showToast(msg, "error");
  };

  // Variable editor
  state.customVariables = {};
  const renderVarEditor = (): void => {
    elements.varRows.innerHTML = Object.entries(state.customVariables)
      .map(
        ([key, val], i) =>
          `<div class="var-row">
          <input class="var-key-input" data-idx="${i}" placeholder="key" value="${escapeHtml(key)}" />
          <input class="var-val-input" data-idx="${i}" placeholder="value" value="${escapeHtml(val)}" />
          <button class="var-del-btn" data-idx="${i}">✕</button>
        </div>`,
      )
      .join("");
    elements.varRows.querySelectorAll<HTMLInputElement>(".var-key-input").forEach((input) => {
      input.addEventListener("input", (e) => {
        const idx = Number((e.currentTarget as HTMLElement).dataset["idx"]);
        const keys = Object.keys(state.customVariables);
        const vals = Object.values(state.customVariables);
        const newKey = (e.currentTarget as HTMLInputElement).value;
        const oldKey = keys[idx];
        if (oldKey !== undefined) {
          delete state.customVariables[oldKey];
          state.customVariables[newKey] = vals[idx] ?? "";
        }
      });
    });
    elements.varRows.querySelectorAll<HTMLInputElement>(".var-val-input").forEach((input) => {
      input.addEventListener("input", (e) => {
        const idx = Number((e.currentTarget as HTMLElement).dataset["idx"]);
        const keys = Object.keys(state.customVariables);
        const key = keys[idx];
        if (key !== undefined) {
          state.customVariables[key] = (e.currentTarget as HTMLInputElement).value;
        }
      });
    });
    elements.varRows.querySelectorAll<HTMLButtonElement>(".var-del-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = Number((e.currentTarget as HTMLElement).dataset["idx"]);
        const keys = Object.keys(state.customVariables);
        const key = keys[idx];
        if (key !== undefined) delete state.customVariables[key];
        renderVarEditor();
      });
    });
  };
  elements.varAddBtn.addEventListener("click", () => {
    const key = `var_${Object.keys(state.customVariables).length + 1}`;
    state.customVariables[key] = "";
    renderVarEditor();
  });
  elements.varToggle.addEventListener("click", () => {
    state.enableVariables = !state.enableVariables;
    elements.varToggle.classList.toggle("active", state.enableVariables);
    elements.varToggle.setAttribute("aria-checked", String(state.enableVariables));
    elements.varEditor.style.display = state.enableVariables ? "block" : "none";
    core.setVariableResolution(state.enableVariables);
  });

  // Keyboard shortcuts
  shadow.addEventListener("keydown", (e: Event) => {
    const ke = e as KeyboardEvent;
    if (
      ke.target instanceof HTMLInputElement ||
      ke.target instanceof HTMLTextAreaElement ||
      ke.target instanceof HTMLSelectElement
    )
      return;
    switch (ke.key.toLowerCase()) {
      case "r":
        if (!core.isRecording() && !state.runningSessionId && !state.activeDataDriven) {
          ke.preventDefault();
          startRecording();
        }
        break;
      case "s":
        if (core.isRecording() || state.runningSessionId || state.activeDataDriven) {
          ke.preventDefault();
          stopCurrentAction();
        }
        break;
      case " ":
        if (state.runningSessionId && !state.activeDataDriven) {
          ke.preventDefault();
          if (state.replayPaused) {
            core.resumeReplay();
            state.replayPaused = false;
          } else {
            core.pauseReplay();
            state.replayPaused = true;
          }
          updateButtons();
          renderDetail();
        }
        break;
      case "escape":
        if (elements.assertModal.classList.contains("open")) {
          closeAssertModal();
        }
        break;
    }
  });

  renderSessionsGrid();
  refreshScan();
  renderSystemLogs();

  cleanupMap.set(shadow, { observer, scanTimer });
}
