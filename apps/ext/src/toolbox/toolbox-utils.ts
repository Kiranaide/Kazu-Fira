import type { StoredSessionV2 } from "../session-types.js";

function requireElement<T extends Element>(root: ParentNode, selector: string): T {
  const node = root.querySelector(selector);
  if (!(node instanceof Element)) {
    throw new Error(`Toolbox node not found: ${selector}`);
  }
  return node as T;
}

function formatRelativeDate(dateValue?: number | string): string {
  if (!dateValue) return "Never";
  const date = typeof dateValue === "number" ? new Date(dateValue) : new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Never";
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hr ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays} days ago`;
}

function sessionLabel(session: StoredSessionV2): string {
  return session.name || "Untitled session";
}

function toSelectorStrategy(
  selector: string,
):
  | { kind: "id"; value: string }
  | { kind: "name"; value: string }
  | { kind: "css"; value: string } {
  if (selector.startsWith("#") && selector.length > 1) {
    return { kind: "id", value: selector.slice(1) };
  }
  if (selector.startsWith('[name="') && selector.endsWith('"]')) {
    return { kind: "name", value: selector.slice(7, -2) };
  }
  return { kind: "css", value: selector };
}

function scanFieldCount(): number {
  return Array.from(
    document.querySelectorAll(
      "input,select,textarea,[contenteditable='true'],[contenteditable='']",
    ),
  ).filter((node) => node instanceof HTMLElement && !node.closest("#__toolbox-root")).length;
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

function injectFontLink(root: Node): void {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href =
    "https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500&family=Geist:wght@400;500;600;700&display=swap";
  root.appendChild(link);
}

export {
  escapeHtml,
  formatRelativeDate,
  formatTime,
  injectFontLink,
  requireElement,
  scanFieldCount,
  sessionLabel,
  toSelectorStrategy,
};
