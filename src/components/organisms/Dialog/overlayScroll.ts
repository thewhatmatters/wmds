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

/** A length of the layout in px with its fraction (`offsetHeight` rounds; a rect is scaled while the panel scales in). */
const px = (...lengths: string[]) => lengths.reduce((sum, length) => sum + (parseFloat(length) || 0), 0);

const outerHeight = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  return (parseFloat(style.height) || element.offsetHeight) + px(style.marginTop, style.marginBottom);
};

/** Read in the layout {@link inMeasuringLayout} sets: every part at its own height, whatever the overlay shows. */
function readMode(scroller: HTMLElement, frame: HTMLElement, bodies: HTMLElement[]): { mode: OverlayScrollMode; reading: string } | null {
  const parts = [...scroller.children] as HTMLElement[];
  if (parts.length === 0 || frame.clientHeight === 0) return null;
  const box = getComputedStyle(frame);
  const room = (parseFloat(box.height) || frame.clientHeight) - px(box.paddingTop, box.paddingBottom, box.borderTopWidth, box.borderBottomWidth);
  const gaps = px(getComputedStyle(scroller).rowGap) * (parts.length - 1);
  const total = parts.reduce((sum, part) => sum + outerHeight(part), gaps);
  const content = bodies.reduce((sum, body) => sum + outerHeight(body), 0);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return { mode: overlayScrollMode(total <= room + 1, room - (total - content), rem), reading: `${room} ${total} ${content}` };
}

/** On the panel while the close has its strip (see `overlayCloseStripClasses`). The layout hangs on it, so a reading can lay the panel out without. */
export const closeStripAttribute = "data-close-strip";

/**
 * For the time of `read`, lay the panel out in one and the same way whatever it shows now: every part as tall as its
 * content, no scrollbar (one that takes room narrows what it is beside), with or without the strip. Every offset is left
 * as it was. Nothing of it is painted.
 */
function inMeasuringLayout<T>(panel: HTMLElement, strip: boolean, scroller: HTMLElement, bodies: HTMLElement[], read: () => T): T {
  const scrollers = [scroller, ...bodies];
  const offsets = scrollers.map((element) => element.scrollTop);
  const had = panel.hasAttribute(closeStripAttribute);
  const parts = [...scroller.children] as HTMLElement[];
  const styled = [scroller, ...parts];
  const styles = styled.map((element) => element.getAttribute("style"));
  const scrollbar = scrollers.some((element) => element.offsetWidth > element.clientWidth);
  panel.toggleAttribute(closeStripAttribute, strip);
  for (const element of scrollers) element.style.setProperty("overflow", "hidden", "important");
  for (const body of bodies) body.style.setProperty("flex", "none", "important");
  if (scrollbar) {
    // WebKit keeps what a container query chose beside the scrollbar until the width changes in a layout of its own.
    for (const part of parts) {
      part.style.setProperty("transition", "none", "important");
      part.style.setProperty("width", "0", "important");
    }
    void panel.offsetHeight;
    for (const part of parts) part.style.removeProperty("width");
  }
  try {
    return read();
  } finally {
    panel.toggleAttribute(closeStripAttribute, had);
    styled.forEach((element, index) => {
      // Not `setAttribute("style")`: a content security policy without inline styles blocks it, and the reading's styles stay.
      const style = styles[index];
      element.style.cssText = style ?? "";
      if (style == null) element.removeAttribute("style");
    });
    scrollers.forEach((element, index) => {
      const offset = offsets[index] ?? 0;
      if (element.scrollTop !== offset) element.scrollTop = offset;
    });
  }
}

/** Frames after a change of layout in which what follows may be its own doing (a part inside that fits itself again): half a second. */
const settleFrames = 30;
/** The most changes in a row, each before the last one has settled. */
const maxChanges = 12;

/**
 * Lets a change of layout through, or holds the one on the page. {@link inMeasuringLayout} takes the layout out of the
 * reading, but not what a part inside did because of it (it had less width and fitted itself again). Such a loop comes
 * back to a layout with the very reading that made it leave: then it stays, for as long as the reading is that one.
 * And whatever the readings say, {@link maxChanges} is the end of it. Another reading once the changes have settled, or
 * another window, text size or content at once, is a real change and is followed.
 */
export function createLayoutHold() {
  let around = "";
  /** The layouts left since the changes began, each with the reading it was left on. */
  let left = new Set<string>();
  let changes = 0;
  let held: string | null = null;
  let settling = false;
  const start = () => {
    left = new Set();
    changes = 0;
    held = null;
  };
  return {
    /** Whether to go from `now` to `next`. `aroundNow`: the window and the text size; `reading`: what `next` was chosen on. */
    allows(now: string, next: string, reading: string, aroundNow: string): boolean {
      if (aroundNow !== around) {
        around = aroundNow;
        start();
      }
      if (now === next) {
        held = null;
        return false;
      }
      if (!settling) {
        if (held === reading) return false;
        start();
      }
      const leaving = `${now}: ${reading}`;
      if (left.has(leaving) || changes === maxChanges) {
        held = reading;
        return false;
      }
      left.add(leaving);
      changes += 1;
      settling = true;
      return true;
    },
    /** Other content: the same readings may come back for a reason. {@link maxChanges} still counts, as content can follow the layout. */
    contentChanged() {
      left = new Set();
      held = null;
    },
    /** Call it {@link settleFrames} after the last change. */
    settled() {
      settling = false;
    },
  };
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
 * same elements, so focus never moves. The choice is always read in one and the same layout, whatever is on the page
 * ({@link inMeasuringLayout}), and a change that comes back is not made again ({@link createLayoutHold}), so it can't
 * switch back and forth.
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
  const hold = useRef<ReturnType<typeof createLayoutHold> | null>(null);
  const settle = useRef(0);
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
      const title = close && wholeWords && titleId != null ? document.getElementById(titleId) : null;
      const read = <T,>(withStrip: boolean, what: () => T) => inMeasuringLayout(panel, withStrip, scroller, bodies, what);
      const fullWidth = title != null ? read(true, () => title.clientWidth) : 0;
      const beside = read(false, () => ({
        needsRoom: title != null && titleWordNeedsRoom(title, fullWidth),
        at: readMode(scroller, frame, bodies),
      }));
      const at = beside.needsRoom ? read(true, () => readMode(scroller, frame, bodies)) : beside.at;
      if (at == null) return false;
      const next = { mode: at.mode, strip: close && (at.mode === "panel" || beside.needsRoom) };
      const view = window.visualViewport;
      const around = [window.innerWidth, window.innerHeight, view?.width, view?.height, getComputedStyle(document.documentElement).fontSize];
      const key = (layout: OverlayLayout) => `${layout.mode} ${layout.strip}`;
      hold.current ??= createLayoutHold();
      if (!hold.current.allows(key(now), key(next), `${at.reading} ${beside.needsRoom}`, around.join(" "))) return false;
      window.cancelAnimationFrame(settle.current);
      let frames = settleFrames;
      const step = () => {
        frames -= 1;
        if (frames === 0) hold.current?.settled();
        else settle.current = window.requestAnimationFrame(step);
      };
      settle.current = window.requestAnimationFrame(step);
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
      hold.current = null;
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
    const parts = new MutationObserver(() => {
      hold.current?.contentChanged();
      watch();
    });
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
