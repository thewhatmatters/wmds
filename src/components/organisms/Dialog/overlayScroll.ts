import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { OverlayStart } from "../../../lib/dialogOverlay";
import { isTextEntry, readDialogKeyboardOpen } from "./dialogKeyboard";
import { revealFocusedFields } from "./revealField";
import { titleRoom, titleWordNeedsRoom } from "./titleWords";

/**
 * What scrolls in an open overlay. `none`: everything fits. `body`: the body scrolls between the fixed header and
 * footer. `panel`: they leave the body too little room, so header, body and footer scroll together.
 */
export type OverlayScrollMode = "none" | "body" | "panel";

/** The least room a scrolling body keeps, in rem: about four lines of text at any text size. */
export const overlayBodyMinRem = 6;

/** The least share of the panel's inner height a scrolling body keeps: the fixed header and footer never take more than it. */
export const overlayBodyMinShare = 0.5;

/**
 * `room`: the panel's inner height; `bodyRoom`: that less the header, the footer and the gaps between them (px). `alert`:
 * the tallest error message in the body (px): when it can't show whole between the header and the footer, the panel
 * scrolls, so it can.
 *
 * `keyboard`: the mode now, while a phone keyboard is open. It takes its room from the body alone, so the share doesn't
 * count, and a panel that scrolls keeps doing so until it closes: its suggestion strip comes and goes while a person types.
 */
export function overlayScrollMode(
  fits: boolean,
  { room, bodyRoom, rem, alert = 0, keyboard }: { room: number; bodyRoom: number; rem: number; alert?: number; keyboard?: OverlayScrollMode },
): OverlayScrollMode {
  if (keyboard === "panel") return "panel";
  if (fits) return "none";
  const share = keyboard == null ? overlayBodyMinShare * room : 0;
  return bodyRoom < Math.max(overlayBodyMinRem * rem, share, alert) ? "panel" : "body";
}

/** A length of the layout in px with its fraction (`offsetHeight` rounds; a rect is scaled while the panel scales in). */
const px = (...lengths: string[]) => lengths.reduce((sum, length) => sum + (parseFloat(length) || 0), 0);

const outerHeight = (element: HTMLElement) => {
  const style = getComputedStyle(element);
  return (parseFloat(style.height) || element.offsetHeight) + px(style.marginTop, style.marginBottom);
};

/** The children that have a box: an app's wrapper with `display: contents` has no size to observe, what is in it has. */
const laidOutChildren = (element: Element): Element[] =>
  [...element.children].flatMap((child) => (getComputedStyle(child).display === "contents" ? laidOutChildren(child) : [child]));

/** Such wrappers themselves, for what is added to them. */
const boxlessChildren = (element: Element): Element[] =>
  [...element.children].flatMap((child) => (getComputedStyle(child).display === "contents" ? [child, ...boxlessChildren(child)] : []));

/** Read in the layout {@link inMeasuringLayout} sets: every part at its own height, whatever the overlay shows. */
function readMode(scroller: HTMLElement, frame: HTMLElement, bodies: HTMLElement[], keyboard?: OverlayScrollMode): { mode: OverlayScrollMode; reading: string } | null {
  const parts = [...scroller.children] as HTMLElement[];
  if (parts.length === 0 || frame.clientHeight === 0) return null;
  const box = getComputedStyle(frame);
  const room = (parseFloat(box.height) || frame.clientHeight) - px(box.paddingTop, box.paddingBottom, box.borderTopWidth, box.borderBottomWidth);
  const gaps = px(getComputedStyle(scroller).rowGap) * (parts.length - 1);
  const total = parts.reduce((sum, part) => sum + outerHeight(part), gaps);
  const content = bodies.reduce((sum, body) => sum + outerHeight(body), 0);
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const alerts = bodies.flatMap((body) => [...body.querySelectorAll<HTMLElement>('[role="alert"]')]);
  const alert = Math.max(0, ...alerts.map((element) => element.offsetHeight));
  const mode = overlayScrollMode(total <= room + 1, { room, bodyRoom: room - (total - content), rem, alert, keyboard });
  return { mode, reading: `${room} ${total} ${content} ${alert}` };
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

/** A pause this long (ms) ends a row of changes. */
const settleMs = 500;
/** The most changes of layout in a row. */
const maxChanges = 12;
/** After that, how often the overlay looks again after a pause, each time with room for a change and one back. */
const maxTries = 5;

/**
 * The emergency stop. {@link inMeasuringLayout} takes the layout out of the reading, but not what a part inside did
 * because of it (it had less width and fitted itself again), so that part could still send the layout back and forth.
 *
 * Every change is followed at once, up to {@link maxChanges} without a pause. Then the layout stays, and after the pause
 * the overlay looks again: a person who changed the content that often has stopped by then, and gets the right layout.
 * A loop comes back every time. After {@link maxTries} it rests, until the reading, the window, the text size or the
 * content is another one. More than one try, because a person can go on just after the pause. While the layout stays, a
 * reading that agrees with it again is no loop's doing, so that starts the count afresh.
 */
export function createLayoutHold() {
  let around = "";
  let changes = 0;
  /** The reading a change was refused on. */
  let refused: string | null = null;
  let tries = 0;
  let resting = false;
  const start = () => {
    changes = 0;
    refused = null;
    tries = 0;
    resting = false;
  };
  return {
    /** Whether to go from `now` to `next`. `aroundNow`: the window and the text size; `reading`: what `next` was chosen on. */
    allows(now: string, next: string, reading: string, aroundNow: string): boolean {
      if (aroundNow !== around || (resting && reading !== refused)) start();
      around = aroundNow;
      if (now === next) {
        if (refused != null) start();
        return false;
      }
      if (resting) return false;
      if (changes === maxChanges) {
        refused = reading;
        return false;
      }
      changes += 1;
      return true;
    },
    contentChanged() {
      if (resting) start();
    },
    /** Call it {@link settleMs} after the last change that was made or refused. Whether to measure once more. */
    settled(): boolean {
      if (refused == null) {
        start();
        return false;
      }
      if (tries === maxTries) {
        resting = true;
        return false;
      }
      tries += 1;
      changes = maxChanges - 2;
      refused = null;
      return true;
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
 * ({@link inMeasuringLayout}), and the changes in a row are counted ({@link createLayoutHold}), so it can't switch back and
 * forth without end.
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
  const keyboardRef = useRef(false);
  /** Where scrolled content was on the screen before what scrolls changed (px under the panel's top). */
  const contentTop = useRef<number | null>(null);

  const bodiesOf = useCallback(
    (element: HTMLElement) => [...element.children].filter((child): child is HTMLElement => child.matches(bodySelector)),
    [bodySelector],
  );

  /** `null`: the layout on the page is the right one. Else whether it changed. */
  const measure = useCallback(
    (hold: ReturnType<typeof createLayoutHold>, sync: boolean): boolean | null => {
      const panel = scroller?.parentElement;
      if (scroller == null || panel == null) return null;
      const frame = boundedByParent ? panel : scroller;
      const bodies = bodiesOf(scroller);
      const now = layoutRef.current;
      const view = window.visualViewport;
      const editableFocused = isTextEntry(document.activeElement);
      keyboardRef.current = readDialogKeyboardOpen({ layoutHeight: window.innerHeight, visual: view, editableFocused }, keyboardRef.current);
      const keyboard = keyboardRef.current ? now.mode : undefined;
      const title = close && wholeWords && titleId != null ? document.getElementById(titleId) : null;
      const read = <T,>(withStrip: boolean, what: () => T) => inMeasuringLayout(panel, withStrip, scroller, bodies, what);
      const fullWidth = title != null ? read(true, () => titleRoom(title)) : 0;
      const beside = read(false, () => ({
        needsRoom: title != null && titleWordNeedsRoom(title, fullWidth),
        at: readMode(scroller, frame, bodies, keyboard),
      }));
      const at = beside.needsRoom ? read(true, () => readMode(scroller, frame, bodies, keyboard)) : beside.at;
      if (at == null) return null;
      const next = { mode: at.mode, strip: close && (at.mode === "panel" || beside.needsRoom) };
      const around = [window.innerWidth, window.innerHeight, view?.width, view?.height, getComputedStyle(document.documentElement).fontSize];
      const key = (layout: OverlayLayout) => `${layout.mode} ${layout.strip}`;
      if (!hold.allows(key(now), key(next), `${at.reading} ${beside.needsRoom}`, around.join(" "))) return key(now) === key(next) ? null : false;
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
      keyboardRef.current = false;
      setLayout(layoutRef.current);
      return undefined;
    }
    const hold = createLayoutHold();
    measure(hold, false);
    if (typeof ResizeObserver === "undefined") return undefined;
    let frame = 0;
    let pause = 0;
    const look = () => {
      const changed = measure(hold, true);
      if (changed == null) return;
      window.clearTimeout(pause);
      pause = window.setTimeout(() => {
        if (hold.settled()) look();
      }, settleMs);
      if (!changed) return;
      // The new layout gives what is observed new sizes: look again in the next frame, not within this notice
      // ("ResizeObserver loop completed with undelivered notifications").
      sizes.disconnect();
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(watch);
    };
    const sizes = new ResizeObserver(look);
    const watch = () => {
      sizes.disconnect();
      if (scroller.parentElement != null) sizes.observe(scroller.parentElement);
      sizes.observe(scroller);
      for (const part of scroller.children) sizes.observe(part);
      // A body at its full height keeps its size when what is in it grows.
      for (const body of bodiesOf(scroller)) for (const child of laidOutChildren(body)) sizes.observe(child);
    };
    watch();
    // A keyboard that closes over a full-screen panel or a sheet changes no size in it.
    const view = window.visualViewport;
    view?.addEventListener("resize", look);
    const parts = new MutationObserver(() => {
      hold.contentChanged();
      watch();
      watchContent();
    });
    // Again after each change: a wrapper can come later. Observing one twice does nothing.
    const watchContent = () => {
      for (const body of bodiesOf(scroller)) for (const element of [body, ...boxlessChildren(body)]) parts.observe(element, { childList: true });
    };
    parts.observe(scroller, { childList: true });
    watchContent();
    // Another title can break without a change of any size.
    const title = titleId != null ? document.getElementById(titleId) : null;
    if (title != null) parts.observe(title, { childList: true, characterData: true, subtree: true });
    return () => {
      window.clearTimeout(pause);
      window.cancelAnimationFrame(frame);
      sizes.disconnect();
      view?.removeEventListener("resize", look);
      parts.disconnect();
    };
  }, [bodiesOf, measure, scroller, titleId]);

  useLayoutEffect(() => (scroller == null ? undefined : revealFocusedFields(scroller)), [scroller]);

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
