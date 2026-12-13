/**
 * When the header swaps parts, the control that had focus may exist in both (a Copy button in the
 * expanded strip and in the collapsed row). Find its twin in the part that is now shown.
 *
 * A match is, in order: the same `data-sticky-key`; else the same element type with the same
 * accessible label (`aria-label`, or its text).
 */
export function findStickyHeaderTwin(focused: HTMLElement, scope: HTMLElement): HTMLElement | null {
  const key = focused.closest<HTMLElement>("[data-sticky-key]")?.dataset.stickyKey;
  if (key != null) {
    const keyed = scope.querySelector<HTMLElement>(`[data-sticky-key="${CSS.escape(key)}"]`);
    if (keyed != null) return focusableWithin(keyed);
  }
  const label = labelOf(focused);
  if (label === "") return null;
  for (const candidate of scope.querySelectorAll<HTMLElement>(focused.tagName)) {
    if (labelOf(candidate) === label) return candidate;
  }
  return null;
}

function labelOf(element: HTMLElement): string {
  return (element.getAttribute("aria-label") ?? element.textContent ?? "").trim().replace(/\s+/g, " ");
}

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

function focusableWithin(element: HTMLElement): HTMLElement {
  return element.matches(FOCUSABLE) ? element : (element.querySelector<HTMLElement>(FOCUSABLE) ?? element);
}

/** Nearest ancestor that scrolls vertically, or `null` for the page (the viewport). */
export function findScrollParent(element: HTMLElement): HTMLElement | null {
  let node = element.parentElement;
  while (node != null && node !== document.body && node !== document.documentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") return node;
    node = node.parentElement;
  }
  return null;
}
