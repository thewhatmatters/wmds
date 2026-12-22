/**
 * A window event that asks open menus to measure their place again: their anchor moved without a
 * scroll or a resize (a **Dialog** card moving above a phone keyboard). **useDropdownMenu** listens.
 */
export const floatingRepositionEvent = "wmds:floating-reposition";

export function requestFloatingReposition(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(floatingRepositionEvent));
}
