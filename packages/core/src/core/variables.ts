/**
 * Built-in variable resolvers for dynamic values in scripts.
 *
 * - `timestamp` — Current Unix timestamp
 * - `uuid` — Random UUID v4
 * - `date` — Current ISO date string
 * - `randomInt(min,max)` — Random integer in range (requires `{{randomInt(1,100)}}` syntax)
 *
 * @example
 * ```ts
 * const ts = BUILTIN_VARIABLES.timestamp(); // "1712345678"
 * const id = BUILTIN_VARIABLES.uuid();      // "550e8400-..."
 * const ri = BUILTIN_VARIABLES.randomInt(1, 100); // "42"
 * ```
 */
export const BUILTIN_VARIABLES = {
  timestamp: () => String(Date.now()),
  uuid: () => crypto.randomUUID(),
  date: () => new Date().toISOString().split("T")[0] ?? "",
  randomInt: (min: number, max: number) =>
    String(Math.floor(Math.random() * (max - min + 1)) + min),
} as const;

/**
 * Resolves `{{variableName}}` placeholders in a string using provided variable resolvers.
 *
 * @param raw - String containing `{{var}}` placeholders
 * @param variables - Map of variable names to string values or resolver functions
 * @returns Resolved string with all placeholders replaced
 *
 * @example
 * ```ts
 * const result = resolveValue("Hello {{name}}", { name: "World" });
 * // "Hello World"
 * ```
 */
export function resolveValue(
  raw: string,
  variables: Record<string, string | (() => string)>,
): string {
  return raw.replace(/\{\{(\w+(?:\([^)]*\))?)\}\}/g, (_, key: string) => {
    const hasArgs = key.includes("(");

    if (hasArgs) {
      const fnMatch = key.match(/^(\w+)\((\d+),(\d+)\)$/);
      if (fnMatch) {
        const fnName = fnMatch[1] as string;
        if (fnName === "randomInt" && fnMatch[2] && fnMatch[3]) {
          const min = Number.parseInt(fnMatch[2], 10);
          const max = Number.parseInt(fnMatch[3], 10);
          return BUILTIN_VARIABLES.randomInt(min, max);
        }
      }
      return `{{${key}}}`;
    }

    const builtin = BUILTIN_VARIABLES[key as keyof typeof BUILTIN_VARIABLES];
    if (typeof builtin === "function" && builtin.length === 0) {
      return (builtin as () => string)();
    }

    const userVar = variables[key];
    if (userVar !== undefined) {
      return typeof userVar === "function" ? userVar() : userVar;
    }

    return `{{${key}}}`;
  });
}
