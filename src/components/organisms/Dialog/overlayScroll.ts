import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { OverlayStart } from "../../../lib/dialogOverlay";

/**
 * What scrolls in an open overlay. `none`: everything fits. `body`: the body scrolls between the fixed header and
 * footer. `panel`: they leave the body too little room, so header, body and footer scroll together.
 */
export type OverlayScrollMode = "none" | "body" | "panel";

/** The least room a scrolling body keeps, in rem: about four lines of text at any text size. */
export const overlayBodyMinRem = 6;

/** `bodyRoom`: the panel's inner height less the header, the footer and the gaps between them (px). */
export function overlayScrollMode(fits: boolean, bodyRoom: number, rem: number): OverlayScrollMode {
  if (fits) return "none";
  return bodyRoom < overlayBodyMinRem * rem ? "panel" : "body";
}

const paddingY = (element: Element) => {
  const style = getComputedStyle(element);
  return parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
};

function readMode(scroller: HTMLElement, frame: HTMLElement, bodies: HTMLElement[], mode: OverlayScrollMode): OverlayScrollMode {
  const first = scroller.firstElementChild as HTMLElement | null;
  const last = scroller.lastElementChild as HTMLElement | null;
  if (first == null || last == null || frame.clientHeight === 0) return mode;
  // Layout boxes (`offset*`), not rects: the panel scales in, and scrolling must not count.
  const total = last.offsetTop + last.offsetHeight - first.offsetTop;
  const drawn = bodies.reduce((sum, body) => sum + body.offsetHeight, 0);
  const room = frame.clientHeight - paddingY(frame);
  // In `panel` mode the body is as tall as its content; in the others it may hold more than it shows.
  const cut = mode !== "panel" && bodies.some((body) => body.scrollHeight > body.clientHeight + 1);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return overlayScrollMode(!cut && total <= room + 1, room - (total - drawn), rem);
}

/**
 * What decides the mode, apart from the mode's own layout. The text counts by its length only: a header text that
 * changes to another of the same length is not noticed in `panel` mode, which then stays until something else changes
 * (everything can still be reached).
 */
const conditions = (scroller: HTMLElement, frame: HTMLElement) =>
  [
    window.innerHeight,
    frame.clientWidth,
    frame.clientHeight,
    getComputedStyle(document.documentElement).fontSize,
    scroller.textContent?.length,
  ].join(" ");

/**
 * Picks the {@link OverlayScrollMode} of a **Dialog**, **AlertDialog** or **Sheet** and keeps it right while the text
 * size, the window or the content changes.
 *
 * Measured, because CSS can't ask it: whether the body keeps enough room depends on the header's own height (its
 * text, wrapped), and no query or `min()` compares a sibling's content height with the panel's. Only the choice is
 * measured; each mode is plain CSS on the same elements, so focus never moves.
 *
 * The scroll offset carries over as it is: content scrolled `n` px up under a fixed header sits exactly where it does
 * when the whole panel is scrolled `n` px, so nothing jumps.
 *
 * `scroller` holds header, bodies and footer and scrolls in `panel` mode. The bounded box is the scroller, or its
 * parent (`boundedByParent`: the scroller is `display: contents` in the other modes).
 */
export function useOverlayScroll(bodySelector: string, { boundedByParent = false }: { boundedByParent?: boolean } = {}) {
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<OverlayScrollMode>("none");
  const modeRef = useRef(mode);
  const offset = useRef<number | null>(null);
  /**
   * The conditions `panel` was settled in. Its header is shorter (the title runs under the pinned close), so near the
   * limit each mode would ask for the other; `panel` stays until something else changes.
   */
  const settledIn = useRef<string | null>(null);

  const bodiesOf = useCallback(
    (element: HTMLElement) => [...element.children].filter((child): child is HTMLElement => child.matches(bodySelector)),
    [bodySelector],
  );

  const measure = useCallback(
    (sync: boolean) => {
      const frame = boundedByParent ? scroller?.parentElement : scroller;
      if (scroller == null || frame == null) return;
      if (modeRef.current === "panel") {
        const now = conditions(scroller, frame);
        const same = settledIn.current == null || settledIn.current === now;
        settledIn.current = now;
        if (same) return;
      } else {
        settledIn.current = null;
      }
      const bodies = bodiesOf(scroller);
      const next = readMode(scroller, frame, bodies, modeRef.current);
      if (next === modeRef.current) return;
      if ((next === "panel") !== (modeRef.current === "panel")) {
        offset.current = modeRef.current === "panel" ? scroller.scrollTop : (bodies[0]?.scrollTop ?? 0);
      }
      modeRef.current = next;
      settledIn.current = null;
      // From a resize: on the page before this frame paints.
      if (sync) flushSync(() => setMode(next));
      else setMode(next);
    },
    [bodiesOf, boundedByParent, scroller],
  );

  useLayoutEffect(() => {
    if (scroller == null) {
      // Closed: the next open starts afresh.
      modeRef.current = "none";
      setMode("none");
      return undefined;
    }
    measure(false);
    if (typeof ResizeObserver === "undefined") return undefined;
    const sizes = new ResizeObserver(() => measure(true));
    const watch = () => {
      sizes.disconnect();
      if (scroller.parentElement != null) sizes.observe(scroller.parentElement);
      sizes.observe(scroller);
      for (const part of scroller.children) sizes.observe(part);
      // A body at its full height keeps its size when what is in it grows.
      for (const body of bodiesOf(scroller)) for (const child of body.children) sizes.observe(child);
    };
    watch();
    const parts = new MutationObserver(watch);
    parts.observe(scroller, { childList: true });
    for (const body of bodiesOf(scroller)) parts.observe(body, { childList: true });
    return () => {
      sizes.disconnect();
      parts.disconnect();
    };
  }, [bodiesOf, measure, scroller]);

  // Hand the scroll offset to the element that scrolls now, before the paint.
  useLayoutEffect(() => {
    const top = offset.current;
    offset.current = null;
    if (scroller == null) return;
    const target = mode === "panel" ? scroller : bodiesOf(scroller)[0];
    if (top != null && target != null) target.scrollTop = top;
    // The other mode's header can be taller: settle before the paint.
    measure(false);
  }, [bodiesOf, measure, mode, scroller]);

  return { mode, setScroller };
}

/**
 * Where an overlay that opens in `panel` mode starts: at the top, with focus on its title. The first control can be a
 * whole screen down there, and focus would scroll the title away. `null` in the other modes, or with no title.
 * The mode is set in a layout effect of the opening render, so it is known when focus is placed a frame later.
 */
export function overlayStart(panel: HTMLElement): OverlayStart | null {
  const scroller = panel.querySelector<HTMLElement>('[data-sheet-scroll="panel"], [data-dialog-scroll="panel"]');
  const titleId = panel.getAttribute("aria-labelledby")?.split(/\s+/)[0];
  const title = titleId ? document.getElementById(titleId) : null;
  return scroller != null && title != null && scroller.contains(title) ? { title, scroller } : null;
}
