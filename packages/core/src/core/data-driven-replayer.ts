import { Replayer } from "./replayer";
import type { FormScript } from "./schema";
import type { ReplayOptions } from "./types";

/** Options for configuring DataDrivenReplayer behavior. */
export interface DataDrivenReplayOptions {
  script: FormScript;
  data: Iterable<Record<string, string>>;
  speed?: number;
  delay?: number;
  selectorTypes?: ReplayOptions["selectorTypes"];
  onBeforeAction?: ReplayOptions["onBeforeAction"];
  onError?: ReplayOptions["onError"];
  onRunComplete?: (
    result: { success: boolean; duration: number; error?: Error },
    row: Record<string, string>,
    index: number,
  ) => void;
}

/**
 * Replays a recorded script against multiple data rows.
 *
 * Each row populates script variables, runs a fresh replay session,
 * and collects pass/fail results.
 *
 * @example
 * ```ts
 * const dr = new DataDrivenReplayer({ script, data: csvParse(csv) });
 * const results = await dr.run();
 * console.log(`${results.passed}/${results.totalRuns} passed`);
 * ```
 */
export class DataDrivenReplayer {
  private options: DataDrivenReplayOptions;
  private aborted = false;

  constructor(options: DataDrivenReplayOptions) {
    this.options = options;
  }

  abort(): void {
    this.aborted = true;
  }

  async run(): Promise<{
    totalRuns: number;
    passed: number;
    failed: number;
    results: Array<{ success: boolean; duration: number; index: number }>;
  }> {
    const results: Array<{ success: boolean; duration: number; index: number }> = [];
    let passed = 0;
    let failed = 0;
    let index = 0;

    for (const row of this.options.data) {
      if (this.aborted) break;

      const runStart = performance.now();
      let success = false;
      let error: Error | undefined;

      try {
        const opts: ReplayOptions = {
          script: this.options.script,
          context: { variables: row },
        };
        if (this.options.selectorTypes) {
          opts.selectorTypes = this.options.selectorTypes;
        }
        if (this.options.onBeforeAction) {
          opts.onBeforeAction = this.options.onBeforeAction;
        }
        if (this.options.onError) {
          opts.onError = this.options.onError;
        }
        if (this.options.speed !== undefined) {
          opts.speedMultiplier = this.options.speed;
        }
        const replayer = new Replayer(opts);

        await replayer.play();
        success = replayer.state === "done";
      } catch (err) {
        error = err as Error;
        success = false;
      }

      const duration = performance.now() - runStart;
      const result = { success, duration, index };

      results.push(result);

      if (success) {
        passed++;
      } else {
        failed++;
      }

      const runResult: { success: boolean; duration: number; error?: Error } = {
        success,
        duration,
      };
      if (error) {
        runResult.error = error;
      }
      this.options.onRunComplete?.(runResult, row, index);

      if (this.options.delay && index < getIterableSize(this.options.data) - 1) {
        await new Promise((resolve) => setTimeout(resolve, this.options.delay));
      }

      index++;
    }

    return { totalRuns: results.length, passed, failed, results };
  }
}

function getIterableSize(data: Iterable<unknown>): number {
  if (Array.isArray(data)) return data.length;
  return Infinity;
}
