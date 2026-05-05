import { validateScript } from "./migrations";
import type { FormScript } from "./schema";

/**
 * Serializes a FormScript to a JSON string.
 *
 * @param script - The script to serialize
 * @param pretty - Whether to pretty-print (default: true)
 * @returns JSON string representation
 *
 * @example
 * ```ts
 * const json = serializeScript(script);
 * localStorage.setItem("saved-form", json);
 * ```
 */
export function serializeScript(script: FormScript, pretty = true): string {
  return JSON.stringify(script, null, pretty ? 2 : 0);
}

/**
 * Deserializes a JSON string into a validated FormScript.
 *
 * @param raw - JSON string to deserialize
 * @returns Validated FormScript
 * @throws If JSON is invalid or script is malformed
 *
 * @example
 * ```ts
 * const script = deserializeScript(localStorage.getItem("saved-form")!);
 * const replayer = new Replayer({ script });
 * ```
 */
export function deserializeScript(raw: string): FormScript {
  try {
    return validateScript(JSON.parse(raw) as unknown);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown parse error";
    throw new Error(`Invalid script JSON: ${message}`);
  }
}
