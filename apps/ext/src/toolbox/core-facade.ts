import type { ScriptContext, SelectorTypePriority } from "kazu-fira";
import {
  csvParse,
  DataDrivenReplayer,
  type DataDrivenReplayOptions,
  type FormScript,
  Recorder,
  Replayer,
  type ReplayPerformanceResult,
  resolveValue,
} from "kazu-fira";
import { exportToPlaywright } from "kazu-fira/adapters";
import { watchOpenShadowRoots } from "../adapters/shadow-dom.js";
import {
  recordedScriptToStoredSession,
  storedSessionToFormScript,
} from "../cli/recording-store.js";
import type { StoredSessionV2 } from "../session-types.js";

type PerStepResult = { index: number; duration: number; success: boolean };

type ReplayCallbacks = {
  onStepStart?: (index: number) => void;
  onStepResult?: (result: PerStepResult) => void;
  onError?: (message: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  onComplete?: (result: ReplayPerformanceResult) => void;
};

type DataDrivenCallbacks = {
  onRunStart?: (totalRows: number) => void;
  onRunComplete?: (
    result: { success: boolean; duration: number; error?: Error },
    row: Record<string, string>,
    index: number,
  ) => void;
  onFinish?: (summary: { totalRuns: number; passed: number; failed: number }) => void;
  onStepStart?: (index: number) => void;
  onError?: (message: string) => void;
};

const TOOLBOX_ROOT_ID = "__toolbox-root";

function createIgnoreSelector(): string[] {
  return [`#${TOOLBOX_ROOT_ID}`];
}

export function createToolboxCoreFacade() {
  let recorder: Recorder | null = null;
  let activeReplayer: Replayer | null = null;
  let activeDataDriven: DataDrivenReplayer | null = null;
  let enableVariables = false;
  let replaySpeed = 1;
  let selectorTypes: SelectorTypePriority[] | undefined;

  return {
    startRecording() {
      recorder = new Recorder({
        ignore: createIgnoreSelector(),
        observeShadowRoots: (onShadowRoot) =>
          watchOpenShadowRoots((shadowRoot) => {
            const host = shadowRoot.host;
            if (host instanceof HTMLElement && host.id === TOOLBOX_ROOT_ID) {
              return;
            }
            onShadowRoot(shadowRoot);
          }),
      });
      recorder.start();
    },

    stopRecording(name?: string): StoredSessionV2 | null {
      if (!recorder) {
        return null;
      }

      const recorded = recorder.stop();
      recorder = null;

      const script: FormScript = {
        version: 2,
        id: recorded.id ?? `script-${Date.now()}`,
        name: name ?? recorded.name ?? "Recording",
        createdAt: recorded.createdAt,
        updatedAt: recorded.updatedAt ?? Date.now(),
        origin: recorded.origin ?? location.origin,
        steps: recorded.steps ?? [],
      };

      return recordedScriptToStoredSession(script);
    },

    cancelRecording() {
      if (!recorder) {
        return;
      }
      recorder.stop();
      recorder = null;
    },

    isRecording() {
      return recorder !== null;
    },

    async replaySession(session: StoredSessionV2, callbacks: ReplayCallbacks = {}) {
      const script = storedSessionToFormScript(session);
      const expectedOrigin = session.browser?.url ? parseOrigin(session.browser.url) : null;
      const context: ScriptContext | undefined = enableVariables ? { variables: {} } : undefined;
      const replayer = new Replayer({
        script,
        speedMultiplier: replaySpeed,
        ...(expectedOrigin ? { expectedOrigin } : {}),
        ...(selectorTypes ? { selectorTypes } : {}),
        ...(context ? { context } : {}),
        onBeforeAction: async (step) => {
          const index = script.steps.indexOf(step);
          callbacks.onStepStart?.(index);
          return true;
        },
        onError: (step, error) => {
          callbacks.onError?.(`${step.type}: ${error.message}`);
          return "skip";
        },
      });
      activeReplayer = replayer;
      replayer.on("pause", () => callbacks.onPause?.());
      replayer.on("resume", () => callbacks.onResume?.());
      replayer.on("step:after", (payload) => {
        if (payload.name !== "step:after") return;
        callbacks.onStepResult?.({
          index: payload.index,
          duration: payload.durationMs,
          success: payload.success,
        });
      });

      try {
        const result = await replayer.play();
        callbacks.onComplete?.(result);
      } finally {
        activeReplayer = null;
      }
    },

    async dataDrivenReplaySession(
      session: StoredSessionV2,
      data: Record<string, string>[],
      callbacks: DataDrivenCallbacks = {},
    ) {
      const script = storedSessionToFormScript(session);
      callbacks.onRunStart?.(data.length);

      const ddOpts: DataDrivenReplayOptions = {
        script,
        data,
        speed: replaySpeed,
        selectorTypes,
        onBeforeAction: async (step) => {
          callbacks.onStepStart?.(script.steps.indexOf(step));
          return true;
        },
        onError: (step, error) => {
          callbacks.onError?.(`${step.type}: ${error.message}`);
          return "skip";
        },
      };
      if (callbacks.onRunComplete) {
        ddOpts.onRunComplete = callbacks.onRunComplete;
      }
      const ddReplayer = new DataDrivenReplayer(ddOpts);
      activeDataDriven = ddReplayer;

      try {
        const summary = await ddReplayer.run();
        callbacks.onFinish?.(summary);
      } finally {
        activeDataDriven = null;
      }
    },

    parseCsv(text: string): Record<string, string>[] {
      return csvParse(text);
    },

    resolveValue(template: string, vars?: Record<string, string | (() => string)>): string {
      return resolveValue(template, vars ?? {});
    },

    setVariableResolution(enabled: boolean): void {
      enableVariables = enabled;
    },

    getVariableResolution(): boolean {
      return enableVariables;
    },

    setReplaySpeed(speed: number): void {
      replaySpeed = speed;
    },

    getReplaySpeed(): number {
      return replaySpeed;
    },

    skipToStep(n: number): void {
      activeReplayer?.skipToStep(n);
    },

    setSelectorTypes(types: SelectorTypePriority[] | undefined): void {
      selectorTypes = types;
    },

    getSelectorTypes(): SelectorTypePriority[] | undefined {
      return selectorTypes;
    },

    abortDataDriven(): void {
      activeDataDriven?.abort();
      activeDataDriven = null;
    },

    pauseReplay() {
      void activeReplayer?.pause();
    },

    resumeReplay() {
      activeReplayer?.resume();
    },

    async stepReplay() {
      if (!activeReplayer) return;
      await activeReplayer.stepForward();
    },

    stopReplay() {
      activeReplayer?.stop();
      activeReplayer = null;
      activeDataDriven?.abort();
      activeDataDriven = null;
    },

    isReplaying() {
      return activeReplayer !== null || activeDataDriven !== null;
    },

    isDataDrivenRunning() {
      return activeDataDriven !== null;
    },

    exportSessionToPlaywright(session: StoredSessionV2): string {
      const script = storedSessionToFormScript(session);
      return exportToPlaywright(script);
    },
  };
}

export type ToolboxCoreFacade = ReturnType<typeof createToolboxCoreFacade>;

function parseOrigin(url: string): string | null {
  if (!url) {
    return null;
  }
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}
