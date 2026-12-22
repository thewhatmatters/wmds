/** Marks the toast region, so a panel that closes on a press or a focus outside it can leave toasts alone. */
export const toastLayerAttribute = "data-wmds-toasts";

function inToast(target: EventTarget | null | undefined): boolean {
  return target instanceof Element && target.closest(`[${toastLayerAttribute}]`) != null;
}

/** The event is on a toast, or moves focus into one. */
export function isToastEvent(event: Event | undefined): boolean {
  if (event == null) return false;
  return inToast(event.target) || (event.type === "focusout" && inToast((event as FocusEvent).relatedTarget));
}
