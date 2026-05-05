export function isReactSelectInput(target: Element): target is HTMLInputElement {
  if (!(target instanceof HTMLInputElement)) {
    return false;
  }
  return target.getAttribute("role") === "combobox" && target.id.startsWith("react-select-");
}

export function isOptionOwnedByReactSelectInput(input: HTMLInputElement, option: Element): boolean {
  const controlsId = input.getAttribute("aria-controls");
  if (controlsId) {
    const controlledMenu = document.getElementById(controlsId);
    if (controlledMenu?.contains(option)) {
      return true;
    }
  }

  const activeDescendant = input.getAttribute("aria-activedescendant");
  if (activeDescendant && option.id === activeDescendant) {
    return true;
  }

  if (option.getAttribute("data-value") !== null || option.getAttribute("data-id") !== null) {
    return true;
  }

  return false;
}
