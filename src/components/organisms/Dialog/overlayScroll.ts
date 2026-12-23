import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { OverlayStart } from "../../../lib/dialogOverlay";
import { titleWordNeedsRoom } from "./titleWords";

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

/** On the panel while the close has its strip (see `overlayCloseStripClasses`). The layout hangs on it, so a reading can lay the panel out without. */
export const closeStripAttribute = "data-close-strip";

/** Lay the panel out with or without the strip for the time of `read`, with every offset left as it was. */
function readWithStrip<T>(panel: HTMLElement, strip: boolean, scrollers: HTMLElement[], read: () => T): T {
  if (panel.hasAttribute(closeStripAttribute) === strip) return read();
  const offsets = scrollers.map((element) => element.scrollTop);
  panel.toggleAttribute(closeStripAttribute, strip);
  try {
    return read();
  } finally {
    panel.toggleAttribute(closeStripAttribute, !strip);
    scrollers.forEach((element, index) => {
      const offset = offsets[index] ?? 0;
      if (element.scrollTop !== offset) element.scrollTop = offset;
    });
  }
}

interface OverlayLayout {
  mode: OverlayScrollMode;
  /** The close has the first line to itself, in a strip the content never enters; the title starts under it. */
  strip: boolean;
}

/**
 * Picks the {@link OverlayScrollMode} of a **Dialog**, **AlertDialog** or **Sheet**, and whether the close has a strip
 * of its own, and keeps both right while the text size, the window or the content changes.
 *
 * The strip is there while the whole panel scrolls (the close stays, and never covers what scrolls), and, with
 * `wholeWords`, when a word of the title would break beside the close and is whole on the full width (a phone at 200%
 * text). A word too long for the full width breaks where it is, so nothing moves for it.
 *
 * Measured, because CSS can't ask it: whether the body keeps enough room depends on the header's own height (its
 * text, wrapped), and no query asks whether a word breaks. Only the choice is measured; each layout is plain CSS on the
 * same elements, so focus never moves. The choice is always read from the layout with the close beside the title, so it
 * does not depend on the layout that is on the page and can't switch back and forth.
 *
 * Content a person has scrolled stays where it is on the screen when what scrolls changes; at the top it stays at the top.
 *
 * `scroller` holds header, bodies and footer and scrolls in `panel` mode; the panel is its parent. The bounded box is
 * the scroller, or the panel (`boundedByParent`: the scroller has no bounds of its own in the other modes).
 */
export function useOverlayScroll(
  bodySelector: string,
  {
    boundedByParent = false,
    close = false,
    titleId,
    wholeWords = false,
  }: { boundedByParent?: boolean; close?: boolean; titleId?: string; wholeWords?: boolean } = {},
) {
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const [layout, setLayout] = useState<OverlayLayout>({ mode: "none", strip: false });
  const layoutRef = useRef(layout);
  /** Where scrolled content was on the screen before what scrolls changed (px under the panel's top). */
  const contentTop = useRef<number | null>(null);

  const bodiesOf = useCallback(
    (element: HTMLElement) => [...element.children].filter((child): child is HTMLElement => child.matches(bodySelector)),
    [bodySelector],
  );

  const measure = useCallback(
    (sync: boolean): boolean => {
      const panel = scroller?.parentElement;
      if (scroller == null || panel == null) return false;
      const frame = boundedByParent ? panel : scroller;
      const bodies = bodiesOf(scroller);
      const now = layoutRef.current;
      const scrollers = [scroller, ...bodies];
      const title = close && wholeWords && titleId != null ? document.getElementById(titleId) : null;
      const fullWidth = title != null ? readWithStrip(panel, true, scrollers, () => title.clientWidth) : 0;
      const beside = readWithStrip(panel, false, scrollers, () => ({
        needsRoom: title != null && titleWordNeedsRoom(title, fullWidth),
        mode: readMode(scroller, frame, bodies, now.mode),
      }));
      const mode = beside.needsRoom
        ? readWithStrip(panel, true, scrollers, () => readMode(scroller, frame, bodies, now.mode))
        : beside.mode;
      const next = { mode, strip: close && (mode === "panel" || beside.needsRoom) };
      if (next.mode === now.mode && next.strip === now.strip) return false;
      const body = bodies[0];
      if ((next.mode === "panel") !== (now.mode === "panel") && body != null) {
        const scrolled = now.mode === "panel" ? scroller.scrollTop : body.scrollTop;
        const inner = now.mode === "panel" ? 0 : body.scrollTop;
        contentTop.current = scrolled > 0 ? body.getBoundingClientRect().top - inner - panel.getBoundingClientRect().top : null;
      }
      layoutRef.current = next;
      // From a resize: on the page before this frame paints.
      if (sync) flushSync(() => setLayout(next));
      else setLayout(next);
      return true;
    },
    [bodiesOf, boundedByParent, close, scroller, titleId, wholeWords],
  );

  useLayoutEffect(() => {
    if (scroller == null) {
      // Closed: the next open starts afresh.
      layoutRef.current = { mode: "none", strip: false };
      setLayout(layoutRef.current);
      return undefined;
    }
    measure(false);
    if (typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    const sizes = new ResizeObserver(() => {
      // The new layout gives what is observed new sizes: look again in the next frame, not within this notice
      // ("ResizeObserver loop completed with undelivered notifications").
      if (!measure(true)) return;
      sizes.disconnect();
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(watch);
    });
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
    // Another title can break without a change of any size.
    const title = titleId != null ? document.getElementById(titleId) : null;
    if (title != null) parts.observe(title, { childList: true, characterData: true, subtree: true });
    return () => {
      window.cancelAnimationFrame(frame);
      sizes.disconnect();
      parts.disconnect();
    };
  }, [bodiesOf, measure, scroller, titleId]);

  // Keep scrolled content where it was, on the element that scrolls now, before the paint.
  useLayoutEffect(() => {
    const top = contentTop.current;
    contentTop.current = null;
    const panel = scroller?.parentElement;
    if (scroller == null || panel == null || top == null) return;
    const body = bodiesOf(scroller)[0];
    if (body == null) return;
    const target = layout.mode === "panel" ? scroller : body;
    target.scrollTo?.({ top: 0, behavior: "instant" });
    target.scrollTo?.({ top: body.getBoundingClientRect().top - panel.getBoundingClientRect().top - top, behavior: "instant" });
  }, [bodiesOf, layout, scroller]);

  return { ...layout, setScroller };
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
