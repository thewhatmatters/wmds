import { useEffect, useRef, useState } from "react";

/**
 * A phone keyboard hides at least this much of the layout viewport (px). Browser bars that slide away are
 * well under it; keyboards are well over it (about 260–350px on a phone).
 */
export const dialogKeyboardOpenAtPx = 150;

/** It counts as closed again under this (px), so a suggestion strip changing height never flips it back. */
export const dialogKeyboardCloseAtPx = 100;

export interface DialogKeyboardReading {
  /** `window.innerHeight` — the layout viewport, which a keyboard does not shrink. */
  layoutHeight: number;
  /** `window.visualViewport` — what is visible; a keyboard shrinks it. */
  visual: { height: number; offsetTop: number; scale: number } | null | undefined;
  /** Focus is in a text field (only a text field raises a keyboard). */
  editableFocused: boolean;
}

/**
 * Whether a phone keyboard is open, from the viewports. Pinch zoom (scale not 1) keeps the last answer:
 * zooming shrinks the visual viewport too. A desktop window resize and a browser bar sliding away change
 * both viewports together, so the difference stays small and the answer stays no.
 */
export function readDialogKeyboardOpen({ layoutHeight, visual, editableFocused }: DialogKeyboardReading, previous: boolean): boolean {
  if (visual == null) return false;
  if (Math.abs(visual.scale - 1) > 0.01) return previous;
  if (!editableFocused) return false;
  const hidden = layoutHeight - visual.height;
  return previous ? hidden >= dialogKeyboardCloseAtPx : hidden >= dialogKeyboardOpenAtPx;
}

const nonTextInputTypes = new Set(["button", "checkbox", "color", "file", "hidden", "image", "radio", "range", "reset", "submit"]);

/** A text field: an input that takes typing, a textarea, or editable content. */
export function isTextEntry(element: Element | null): boolean {
  if (element == null) return false;
  if (element instanceof HTMLTextAreaElement) return !element.readOnly && !element.disabled;
  if (element instanceof HTMLInputElement) return !nonTextInputTypes.has(element.type) && !element.readOnly && !element.disabled;
  return element instanceof HTMLElement && element.isContentEditable;
}

/** The visible area while a phone keyboard is open, in layout-viewport px; `null` while it isn't. */
export type DialogKeyboardArea = { top: number; height: number } | null;

function sameArea(a: DialogKeyboardArea, b: DialogKeyboardArea) {
  return a === b || (a != null && b != null && a.top === b.top && a.height === b.height);
}

/**
 * The visible area above a phone keyboard while `active` (an open, centred dialog); `null` without a
 * keyboard. `onBeforeChange` runs just before it opens or closes, while the page still shows the old
 * place — **DialogPortal** measures the card there to slide it.
 */
export function useDialogKeyboardArea(active: boolean, onBeforeChange?: () => void): DialogKeyboardArea {
  const [area, setArea] = useState<DialogKeyboardArea>(null);
  const beforeChange = useRef(onBeforeChange);
  useEffect(() => {
    beforeChange.current = onBeforeChange;
  });

  useEffect(() => {
    if (!active || typeof window === "undefined") return undefined;
    const visual = window.visualViewport;
    if (visual == null) return undefined;
    let open = false;
    let current: DialogKeyboardArea = null;
    const update = () => {
      const nextOpen = readDialogKeyboardOpen(
        {
          layoutHeight: window.innerHeight,
          visual: { height: visual.height, offsetTop: visual.offsetTop, scale: visual.scale },
          editableFocused: isTextEntry(document.activeElement),
        },
        open,
      );
      // Zoomed in, the card stays where it is: no following the pinch.
      if (nextOpen && open && Math.abs(visual.scale - 1) > 0.01) return;
      const next: DialogKeyboardArea = nextOpen
        ? { top: Math.max(0, Math.round(visual.offsetTop)), height: Math.round(visual.height) }
        : null;
      if (sameArea(next, current)) return;
      if (nextOpen !== open) beforeChange.current?.();
      open = nextOpen;
      current = next;
      setArea(next);
    };
    update();
    visual.addEventListener("resize", update);
    visual.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      visual.removeEventListener("resize", update);
      visual.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setArea(null);
    };
  }, [active]);

  return active ? area : null;
}
