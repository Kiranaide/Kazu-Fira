import type { RecordedAction } from "./types";

export function getCoalesceInputActionIndex(
  actions: RecordedAction[],
  type: RecordedAction["type"],
  selector: RecordedAction["selector"],
  value: string | boolean | string[] | undefined,
  timestamp: number,
): number | null {
  if ((type !== "input" && type !== "change") || typeof value !== "string") {
    return null;
  }
  const candidateIndex = getLastInputLikeActionIndex(actions);
  if (candidateIndex === null) {
    return null;
  }
  const candidate = actions[candidateIndex];
  if (!candidate) {
    return null;
  }
  const lastPrimary = candidate.selector.strategies[0]?.value;
  const currentPrimary = selector.strategies[0]?.value;
  if (!lastPrimary || !currentPrimary || lastPrimary !== currentPrimary) {
    return null;
  }
  return timestamp - candidate.timestamp <= 1500 ? candidateIndex : null;
}

function getLastInputLikeActionIndex(actions: RecordedAction[]): number | null {
  const last = actions.at(-1);
  if (!last) {
    return null;
  }
  if (last.type === "input" || last.type === "change") {
    return actions.length - 1;
  }
  if (last.type === "keyboard") {
    const previousIndex = actions.length - 2;
    const previous = actions[previousIndex];
    if (previous && (previous.type === "input" || previous.type === "change")) {
      return previousIndex;
    }
  }
  return null;
}

export function mergeInputActionAt(
  actions: RecordedAction[],
  index: number,
  value: string | boolean | string[] | undefined,
  timestamp: number,
  delay: number,
  captureDelay: boolean,
): void {
  const action = actions[index];
  if (!action) {
    return;
  }
  action.type = "input";
  action.value = value;
  action.delay += captureDelay ? delay : 0;
  action.timestamp = timestamp;
}

export function getLastInputStepIndex<T extends { type: string }>(steps: T[]): number | null {
  const lastStep = steps.at(-1);
  if (!lastStep) {
    return null;
  }
  if (lastStep.type === "input") {
    return steps.length - 1;
  }
  if (lastStep.type === "keyboard") {
    const previousIndex = steps.length - 2;
    const previous = steps[previousIndex];
    if (previous && previous.type === "input") {
      return previousIndex;
    }
  }
  return null;
}

export function mergeInputStepAt<T extends { type: string }>(
  steps: T[],
  index: number,
  value: string,
  timestamp: number,
): void {
  const step = steps[index];
  if (!step || step.type !== "input") {
    return;
  }
  (step as T & { value: string; timestamp: number }).value = value;
  (step as T & { value: string; timestamp: number }).timestamp = timestamp;
}
