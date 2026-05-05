import type { KazuFiraHooks, KazuFiraPlugin } from "./core/types";

/** @see {@link AssertionError} */
export { AssertionError, createAssertStep } from "./core/assertion-engine";
/** @see {@link DataDrivenReplayer} */
export { DataDrivenReplayer, type DataDrivenReplayOptions } from "./core/data-driven-replayer";
/** @see {@link createEmptyScript} */
export { createEmptyScript, validateScript } from "./core/migrations";
/** @see {@link Recorder} */
export { Recorder, type RecorderState } from "./core/recorder";
/** @see {@link ReplayerState} */
export type { ReplayerState } from "./core/replayer";
/** @see {@link Replayer} */
export { normalizeScriptInput, Replayer } from "./core/replayer";
/** @see {@link FormScript} */
export type {
  AssertionProperty,
  AssertionResult,
  FormScript,
  FormScriptStep,
  ReplayPerformanceResult,
  SelectorFallbacks,
  SelectorStrategy,
  StepTiming,
} from "./core/schema";
/** @see {@link buildSelectorFallbacks} */
export {
  buildSelectorFallbacks,
  extractSelectors,
  iterateFallbackSelectors,
  resolveByFormSelectorStrategy,
  toFormSelectorStrategy,
} from "./core/selector";
/** @see {@link serializeScript} */
export { deserializeScript, serializeScript } from "./core/serializer";
/** @see {@link KazuFiraHooks} */
export type {
  KazuFiraHooks,
  KazuFiraPlugin,
  RecordedAction,
  RecordedScript,
  RecorderOptions,
  ReplayOptions,
  ScriptContext,
  SelectorTypePriority,
} from "./core/types";
/** @see {@link BUILTIN_VARIABLES} */
export { BUILTIN_VARIABLES, resolveValue } from "./core/variables";
/** @see {@link ExportOptions} */
export type { ExportOptions } from "./exporters";
/** @see {@link exportToPlaywright} */
export { exportToPlaywright, exportToPuppeteer } from "./exporters";
/** @see {@link csvParse} */
export { csvParse } from "./utils/csv-parse";

/**
 * Installs plugins into a hooks object for use with Recorder or Replayer.
 *
 * @param plugins - Array of plugin instances to install
 * @param hooks - Initial hooks object (default: empty)
 * @returns Merged hooks with all plugin hooks applied
 *
 * @example
 * ```ts
 * const hooks = applyPlugins([loggerPlugin, metricsPlugin]);
 * const recorder = new Recorder({}, hooks);
 * ```
 */
export function applyPlugins(
  plugins: readonly KazuFiraPlugin[] = [],
  hooks: KazuFiraHooks = {},
): KazuFiraHooks {
  for (const plugin of plugins) {
    plugin.install(hooks);
  }

  return hooks;
}
