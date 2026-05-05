/**
 * Parses a CSV string into an array of key-value records.
 *
 * First line is treated as header row. Supports quoted values,
 * comma escaping, and empty lines.
 *
 * @param csv - Raw CSV string with header row
 * @returns Array of records keyed by header values
 *
 * @example
 * ```ts
 * const data = csvParse("name,email\nAlice,alice@example.com");
 * // [{ name: "Alice", email: "alice@example.com" }]
 * ```
 */
export function csvParse(csv: string): Record<string, string>[] {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0] ?? "");
  if (headers.length === 0) return [];

  const result: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i] ?? "");
    if (values.length === 0) continue;
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j++) {
      const header = headers[j];
      if (header) {
        row[header] = values[j] ?? "";
      }
    }
    result.push(row);
  }

  return result;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);

  return result.map((val) => val.trim());
}
