import { createContext, useCallback, useContext, useEffect, useRef } from "react";

/**
 * A panel that closes on Escape or a press outside (**Popover**, **Sheet**) provides this, so a menu or list
 * opened inside it (**MoreMenu**, **Select**, **Combobox**) can say it is open: while it is, the panel leaves
 * that Escape and that press to the menu. The function marks one menu open and returns the call that marks
 * it closed.
 */
export const NestedMenuContext = createContext<(() => () => void) | null>(null);

/** Tell the panel around this menu (if any) that the menu is open, until it closes or unmounts. */
export function useReportNestedMenuOpen(open: boolean) {
  const report = useContext(NestedMenuContext);
  useEffect(() => {
    if (!open || report == null) return undefined;
    return report();
  }, [open, report]);
}

/** Whether a pointer is down on the page now: a menu closed by it stays counted until the press is over. */
let pressing = false;
let watching = false;

function watchPresses() {
  if (watching || typeof document === "undefined") return;
  watching = true;
  document.addEventListener("pointerdown", () => (pressing = true), true);
  document.addEventListener("pointerup", () => (pressing = false), true);
  document.addEventListener("pointercancel", () => (pressing = false), true);
}

/** How long a press may go without its click before the menu stops counting (the button let go off the page). */
const pressWithoutClickMs = 1000;

/**
 * Run `done` once the event that closed a menu is over, so the panel's own handler for that event still sees
 * the menu open. A key (Escape): after this task. A press: after the click that follows it (a person holds
 * the button for tens of milliseconds, and the panel may close on that click), or at once on a cancelled
 * press or the next press when no click comes.
 */
function afterClosingEvent(done: () => void) {
  if (!pressing) {
    setTimeout(done, 0);
    return;
  }
  let finished = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const finish = (wait: boolean) => {
    if (finished) return;
    finished = true;
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("pointercancel", onEnd, true);
    document.removeEventListener("pointerdown", onEnd, true);
    document.removeEventListener("pointerup", onUp, true);
    if (timer != null) clearTimeout(timer);
    if (wait) setTimeout(done, 0);
    else done();
  };
  const onClick = () => finish(true);
  const onEnd = () => finish(false);
  const onUp = () => {
    timer = setTimeout(() => finish(false), pressWithoutClickMs);
  };
  document.addEventListener("click", onClick, true);
  document.addEventListener("pointercancel", onEnd, true);
  document.addEventListener("pointerdown", onEnd, true);
  document.addEventListener("pointerup", onUp, true);
}

/**
 * For the panel: `report` goes in {@link NestedMenuContext}; `menuOpen()` says whether a menu inside is open
 * (or was closed by the event being handled now).
 */
export function useNestedMenuCount() {
  const count = useRef(0);
  const report = useCallback(() => {
    watchPresses();
    count.current += 1;
    let closed = false;
    return () => {
      if (closed) return;
      closed = true;
      afterClosingEvent(() => {
        count.current -= 1;
      });
    };
  }, []);
  const menuOpen = useCallback(() => count.current > 0, []);
  return { report, menuOpen };
}
