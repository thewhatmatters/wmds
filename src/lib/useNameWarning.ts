import { useEffect, type RefObject } from "react";

const controls = "input, textarea, select, button";

type LabelledControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLButtonElement;

/** A label of the app's own names the field: `htmlFor`, or a label around it (**Field**'s is one too). An empty one doesn't. */
function hasLabelOfItsOwn(root: HTMLElement | null): boolean {
  const control = root?.matches(controls) ? root : root?.querySelector(controls);
  const labels = (control as LabelledControl | null | undefined)?.labels;
  return [...(labels ?? [])].some((label) => {
    // The words of the label alone: a select's own text in it ("Select…") is no name.
    const words = label.cloneNode(true) as HTMLLabelElement;
    words.querySelectorAll(controls).forEach((part) => part.remove());
    return words.textContent.trim() !== "" || words.querySelector("[aria-label], img[alt]") != null;
  });
}

/**
 * Warns about a field without a name. `named`: a prop names it. If none does, the page may: that is only known once the
 * field is in it, so the check waits for that. `ref` is the control, or an element around it whose first control it is.
 */
export function useNameWarning(ref: RefObject<HTMLElement | null>, named: boolean, message: string) {
  useEffect(() => {
    if (!named && !hasLabelOfItsOwn(ref.current)) console.warn(message);
  }, [message, named, ref]);
}
