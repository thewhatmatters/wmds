/**
 * Scroll a field that has the focus in as it is drawn. The browser scrolls to the field's own box, or only to the line
 * being typed on, and the pill around it (`data-field-shell`: a "$" before the amount, a note's box, the message under
 * it) is larger, so its edge stayed behind the footer or the header. The largest of them that fits is shown; a field
 * taller than what scrolls stays where the browser put it.
 */
export function revealField(control: HTMLElement): void {
  let view = control.parentElement;
  while (view != null && !(view.scrollHeight > view.clientHeight && /auto|scroll/.test(getComputedStyle(view).overflowY))) view = view.parentElement;
  if (view == null) return;
  const style = getComputedStyle(view);
  const room = view.clientHeight - (parseFloat(style.scrollPaddingTop) || 0) - (parseFloat(style.scrollPaddingBottom) || 0);
  let shown: HTMLElement | null = control.offsetHeight <= room ? control : null;
  for (let shell = control.closest<HTMLElement>("[data-field-shell]"); shell != null && view.contains(shell); shell = shell.parentElement?.closest<HTMLElement>("[data-field-shell]") ?? null) {
    // No height: `display: contents`.
    if (shell.offsetHeight > 0 && shell.offsetHeight <= room) shown = shell;
  }
  shown?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
}

/**
 * {@link revealField} for every field in `scroller` that takes the focus: from Tab, a phone keyboard's next button or the
 * app. Not from a mouse press, where the page would move under the pointer. After the browser's own scroll, before the
 * paint.
 */
export function revealFocusedFields(scroller: HTMLElement): () => void {
  let frame = 0;
  let pressed = false;
  const press = () => {
    pressed = true;
  };
  const release = () => {
    pressed = false;
  };
  const show = (event: FocusEvent) => {
    const field = event.target;
    if (pressed || !(field instanceof HTMLElement) || !field.matches("input, textarea")) return;
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      if (document.activeElement === field) revealField(field);
    });
  };
  scroller.addEventListener("pointerdown", press, true);
  window.addEventListener("pointerup", release, true);
  window.addEventListener("pointercancel", release, true);
  scroller.addEventListener("focusin", show);
  return () => {
    window.cancelAnimationFrame(frame);
    scroller.removeEventListener("pointerdown", press, true);
    window.removeEventListener("pointerup", release, true);
    window.removeEventListener("pointercancel", release, true);
    scroller.removeEventListener("focusin", show);
  };
}
