import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Rendered, not `visibility: hidden`, and not inside an `inert` subtree. */
function isTabbable(node: HTMLElement): boolean {
  if (node.closest("[inert]") != null) return false;
  if (typeof node.checkVisibility === "function") {
    return node.checkVisibility({ visibilityProperty: true });
  }
  return node.offsetParent !== null && getComputedStyle(node).visibility !== "hidden";
}

/** The tabbable controls inside `container`, in DOM order. */
export function tabbablesIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isTabbable);
}

/**
 * Mark everything inert except `keep` and their ancestors — returns cleanup. Unlike `inertPageBehind`,
 * this works when the surface lives inside the page (a header whose bar stays live above its own menu):
 * at every level from each kept element up to `body`, the siblings that hold no kept element go inert.
 */
export function inertAllBut(keep: HTMLElement[]): () => void {
  if (typeof document === "undefined") return () => undefined;
  const holdsKept = (node: Element) => keep.some((element) => node === element || node.contains(element));
  const marked = new Set<HTMLElement>();
  for (const element of keep) {
    for (let node: HTMLElement | null = element; node != null && node !== document.body; node = node.parentElement) {
      const parent = node.parentElement;
      if (parent == null) break;
      for (const sibling of Array.from(parent.children)) {
        if (!(sibling instanceof HTMLElement) || holdsKept(sibling) || sibling.hasAttribute("inert")) continue;
        if (["SCRIPT", "STYLE", "LINK"].includes(sibling.tagName)) continue;
        sibling.setAttribute("inert", "");
        marked.add(sibling);
      }
    }
  }
  return () => {
    for (const node of marked) node.removeAttribute("inert");
  };
}

/** Tab cycle within a modal surface — returns cleanup. */
export function trapFocus(container: HTMLElement): () => void {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Tab") {
      return;
    }

    const focusable = Array.from(
      container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter((node) => isTabbable(node) || node === document.activeElement);

    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    // Focus can start on something that is not a stop (the title, the panel): with no stop before it, Shift+Tab
    // goes to the last one; with none after it, Tab goes to the first. The browser would leave the overlay.
    const beforeFirst = active != null && (first.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_PRECEDING) !== 0;
    const afterLast = active != null && (last.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

    if (event.shiftKey) {
      if (active === first || beforeFirst || !container.contains(active)) {
        event.preventDefault();
        last.focus();
      }
      return;
    }

    if (active === last || afterLast) {
      event.preventDefault();
      first.focus();
    }
  }

  container.addEventListener("keydown", handleKeyDown);
  return () => {
    container.removeEventListener("keydown", handleKeyDown);
  };
}

/**
 * Prevent background scroll while a modal is open — returns cleanup.
 *
 * `html { scrollbar-gutter: stable }` (grid.css) keeps a scrollbar-wide strip after the body stops scrolling,
 * and a fixed scrim cannot paint into it — on a classic-scrollbar platform it shows as a pale band at the
 * trailing edge. While locked the gutter is released so the scrim reaches the edge, and the body takes its
 * width as padding so the page behind does not move.
 */
let scrollLocks = 0;
let releaseScrollLock: () => void = () => undefined;

export function lockBodyScroll(): () => void {
  if (typeof document === "undefined") {
    return () => undefined;
  }

  // Stacked modals share one lock: the first saves the page's styles, the last restores them, in
  // whatever order they close. Restoring per lock would leave the page locked when they close out of order.
  scrollLocks += 1;
  if (scrollLocks === 1) releaseScrollLock = applyScrollLock(document);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) releaseScrollLock();
  };
}

function applyScrollLock({ body, documentElement }: Document): () => void {
  const previousOverflow = body.style.overflow;
  const previousPaddingRight = body.style.paddingRight;
  const previousGutter = documentElement.style.scrollbarGutter;

  body.style.overflow = "hidden";
  // The reserved strip is the viewport less the scrollable area; read it once scrolling is off.
  const reservesGutter = getComputedStyle(documentElement).scrollbarGutter.includes("stable");
  const gutter = reservesGutter ? Math.max(0, window.innerWidth - documentElement.scrollWidth) : 0;
  if (gutter > 0) {
    const currentPaddingRight = parseFloat(getComputedStyle(body).paddingRight) || 0;
    documentElement.style.scrollbarGutter = "auto";
    body.style.paddingRight = `${currentPaddingRight + gutter}px`;
  }

  return () => {
    body.style.overflow = previousOverflow;
    body.style.paddingRight = previousPaddingRight;
    documentElement.style.scrollbarGutter = previousGutter;
  };
}

/** Focus the first tabbable control inside the panel — usually the primary action or close. */
export function focusInitialElement(
  container: HTMLElement,
  preferSelector?: string,
): void {
  if (preferSelector) {
    const preferred = container.querySelector<HTMLElement>(preferSelector);
    if (preferred != null) {
      preferred.focus();
      return;
    }
  }

  const focusable = container.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
  focusable?.focus();
}

/**
 * Mark the page behind a modal surface inert while it is open — returns cleanup. Nodes that were already inert are
 * left alone. `container` is the element the overlay is portalled into: everything beside the overlay there, and at
 * every level from there up to `body`, goes inert. For the body itself that is every other top-level node.
 */
export function inertPageBehind(surface: HTMLElement, container?: HTMLElement): () => void {
  if (typeof document === "undefined") {
    return () => undefined;
  }

  let root: HTMLElement = surface;
  while (root.parentElement != null && root.parentElement !== document.body && root.parentElement !== container) {
    root = root.parentElement;
  }

  const marked: HTMLElement[] = [];
  for (let level: HTMLElement | null = root; level != null && level !== document.body; level = level.parentElement) {
    for (const node of Array.from(level.parentElement?.children ?? [])) {
      if (node === level || !(node instanceof HTMLElement) || node.hasAttribute("inert")) {
        continue;
      }
      node.setAttribute("inert", "");
      marked.push(node);
    }
  }

  return () => {
    for (const node of marked) {
      node.removeAttribute("inert");
    }
  };
}

/** Where focus goes when the opener is gone — the page's main landmark (a deep link has no trigger). */
export function focusMainContent(): void {
  if (typeof document === "undefined") {
    return;
  }
  const main = document.querySelector<HTMLElement>("main, [role='main']");
  if (main == null) {
    return;
  }
  if (!main.hasAttribute("tabindex")) {
    main.setAttribute("tabindex", "-1");
  }
  main.focus({ preventScroll: true });
}

/** What an overlay that scrolls as one opens on: its title, at the top of what scrolls. */
export interface OverlayStart {
  title: HTMLElement;
  scroller: HTMLElement;
}

/** An app that places its own focus does so a frame or two after the open; past this it is not the open any more. */
const openingMs = 500;

/**
 * A place in the panel the app sends focus to on purpose, to be read from there: not in the tab order (a notice with
 * `tabindex="-1"`), so not a control. The title and the panel are the overlay's own.
 */
function isReadingPlace(node: Element | null, panel: HTMLElement, title?: HTMLElement): node is HTMLElement {
  return node instanceof HTMLElement && node !== panel && node !== title && panel.contains(node) && node.tabIndex < 0;
}

/** What scrolls `node` inside the panel: the whole panel's scroller, or the body under a fixed header. */
function scrollerOf(node: HTMLElement, panel: HTMLElement): HTMLElement | null {
  for (let box = node.parentElement; box != null; box = box === panel ? null : box.parentElement) {
    if (box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  }
  return null;
}

/**
 * Scroll `node` into view now and after the next two frames: Chromium lays the opening panel out once more in between.
 * One taller than what scrolls starts at its first line (`nearest`, and the browser's own scroll on focus, can rest on
 * its last). `tallOnly`: any other is left where the browser put it.
 */
function keepInView(node: HTMLElement, panel: HTMLElement, tallOnly = false): void {
  let frames = 2;
  const show = () => {
    if (document.activeElement !== node) return;
    const scroller = scrollerOf(node, panel);
    if (scroller != null && node.offsetHeight > scroller.clientHeight) {
      node.scrollIntoView?.({ block: "start" });
    } else if (!tallOnly) {
      node.scrollIntoView?.({ block: "nearest" });
    }
    frames -= 1;
    if (frames >= 0) window.requestAnimationFrame(show);
  };
  show();
}

/** The header is fixed and the body scrolls: a notice the app focuses while the overlay opens starts at its first line. */
function startOnTallNotice(panel: HTMLElement): () => void {
  const show = (node: Element | null) => {
    if (isReadingPlace(node, panel)) keepInView(node, panel, true);
  };
  const handleFocusIn = (event: FocusEvent) => show(event.target as Element);
  const end = () => {
    window.clearTimeout(timer);
    panel.removeEventListener("focusin", handleFocusIn);
    for (const type of userInputs) document.removeEventListener(type, end, true);
  };
  const timer = window.setTimeout(() => end(), openingMs);
  panel.addEventListener("focusin", handleFocusIn);
  for (const type of userInputs) document.addEventListener(type, end, true);
  show(document.activeElement);
  return end;
}

/**
 * The ring on a title that sits at the very top of what scrolls: inside its line box, so the edge doesn't cut it, and
 * 6px past the text at the sides, taken from the margin, so the words stay where they are.
 */
const titleRing = {
  outline: "2px solid var(--color-focus-ring)",
  outlineOffset: "-2px",
  borderRadius: "var(--radius-surface-sm)",
  marginInline: "-6px",
  paddingInline: "6px",
};

/**
 * Put focus on the title with the scroller at its top, and keep both while the overlay opens: a control that asks for
 * focus then (`autoFocus`, an app's own `focus()`) would scroll the title out of sight. A notice the app focuses keeps
 * the focus, before this or during it ({@link isReadingPlace}), and that ends it, as the first press, key or scroll does.
 * The title is a place to start from, not a control: its `tabindex` goes when focus leaves. It shows the focus ring when a
 * key opened the overlay, so a person using the keyboard sees where they are, and none after a press.
 */
function startOnTitle(panel: HTMLElement, find: () => OverlayStart | null): () => void {
  const start = find();
  if (start == null) return noop;
  const { title } = start;
  if (isReadingPlace(document.activeElement, panel, title)) {
    keepInView(document.activeElement, panel);
    return noop;
  }
  const hadTabIndex = title.hasAttribute("tabindex");
  const { outline, outlineOffset, borderRadius, marginInline, paddingInline } = title.style;
  const ring = lastInputModality() === "keyboard";

  const rest = () => {
    if (!hadTabIndex) title.removeAttribute("tabindex");
    Object.assign(title.style, { outline, outlineOffset, borderRadius, marginInline, paddingInline });
  };
  let ended = false;
  const place = () => {
    if (!hadTabIndex) title.setAttribute("tabindex", "-1");
    Object.assign(title.style, ring ? titleRing : { outline: "none" });
    title.focus({ preventScroll: true });
    start.scroller.scrollTop = 0;
  };
  const handleBlur = () => {
    // Not when the window itself loses focus: the title gets it back.
    if (document.activeElement !== title) rest();
  };
  const handleFocusIn = (event: FocusEvent) => {
    if (event.target === title) return;
    const target = event.target as Element;
    if (isReadingPlace(target, panel, title)) {
      end();
      keepInView(target, panel);
      return;
    }
    // Room again since the open: the header is fixed, so the control may have the focus.
    if (find() == null) {
      end();
      return;
    }
    // Once the caller's focus() is over: it scrolls to its element after this event.
    queueMicrotask(() => {
      if (!ended && panel.isConnected && find() != null) place();
    });
  };
  // WebKit scrolls to the control a frame after its focus() is over, when the title has the focus again.
  const handleScroll = () => {
    if (start.scroller.scrollTop !== 0 && document.activeElement === title && find() != null) start.scroller.scrollTop = 0;
  };
  const end = () => {
    ended = true;
    window.clearTimeout(timer);
    start.scroller.removeEventListener("scroll", handleScroll);
    panel.removeEventListener("focusin", handleFocusIn);
    for (const type of userInputs) document.removeEventListener(type, end, true);
  };
  const timer = window.setTimeout(() => end(), openingMs);

  title.addEventListener("blur", handleBlur);
  place();
  panel.addEventListener("focusin", handleFocusIn);
  start.scroller.addEventListener("scroll", handleScroll);
  for (const type of userInputs) document.addEventListener(type, end, true);
  return () => {
    end();
    title.removeEventListener("blur", handleBlur);
    rest();
  };
}

/**
 * The header was fixed when focus was placed, and the panel begins to scroll as one while it still opens (a font or the
 * content comes in a moment later): `placed`, the control we gave the focus, can now be under the edge. Start on the title
 * after all. Not once the person has pressed a key, tapped or scrolled, or the app has moved the focus, and
 * not from a text field: its phone keyboard can be what took the room, and would close.
 */
function startLate(panel: HTMLElement, placed: Element | null, find: () => OverlayStart | null, start: () => void): () => void {
  if (placed instanceof HTMLElement && placed.matches("input, textarea, [contenteditable]")) return noop;
  const observer = new MutationObserver(() => {
    if (find() == null) return;
    end();
    if (document.activeElement === placed) start();
  });
  const end = () => {
    window.clearTimeout(timer);
    observer.disconnect();
    for (const type of userInputs) document.removeEventListener(type, end, true);
  };
  const timer = window.setTimeout(() => end(), openingMs);
  observer.observe(panel, { subtree: true, attributes: true, attributeFilter: ["data-dialog-scroll", "data-sheet-scroll"] });
  for (const type of userInputs) document.addEventListener(type, end, true);
  return end;
}

const userInputs = ["keydown", "pointerdown", "touchstart", "wheel"] as const;

export interface OverlayLifecycleOptions {
  /** The overlay is showing. The lifecycle runs while this is true and the panel is mounted. */
  open: boolean;
  /** Called when the overlay asks to close (Escape). */
  onClose: () => void;
  /**
   * A modal overlay locks page scroll, makes the page behind inert, and traps Tab inside the panel.
   * A non-modal overlay (Panel) does none of these. Default `true`.
   */
  modal?: boolean;
  /** Escape closes the overlay. It still blocks overlays beneath it when `false`. Default `true`. */
  closeOnEscape?: boolean;
  /** CSS selector for the control that takes focus on open; else the first tabbable control. */
  initialFocus?: string;
  /**
   * Read once on open, when focus is placed: where to start when the whole panel scrolls (its title), whatever
   * `initialFocus` says and whatever control asks for focus while it opens; `null` when the header is fixed. A notice the
   * app focuses (not in the tab order) keeps the focus. A stable function.
   */
  startAt?: (panel: HTMLElement) => OverlayStart | null;
  /** Where focus returns on close; else whatever had focus when the overlay opened. */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** The element the overlay is portalled into; else `document.body`. */
  container?: HTMLElement;
}

/** Open overlays, oldest first. Only the last one answers Escape. */
const overlayStack: object[] = [];

/**
 * The whole open → close lifecycle of an overlay panel, shared by Dialog, Sheet, IntakeModal and Panel.
 *
 * While open: scroll lock, inert page and focus trap (modal only); focus moves into the panel; Escape
 * closes the topmost overlay only, and is left alone when something inside already handled it
 * (`defaultPrevented`). On close: focus returns to the opener when it is still in the page and focus
 * has not moved on elsewhere, else to `<main>` (a deep link has no opener).
 */
export function useOverlayLifecycle(
  panelRef: RefObject<HTMLElement | null>,
  { open, onClose, modal = true, closeOnEscape = true, initialFocus, startAt, returnFocusRef, container }: OverlayLifecycleOptions,
): void {
  const onCloseRef = useRef(onClose);
  const closeOnEscapeRef = useRef(closeOnEscape);
  useEffect(() => {
    onCloseRef.current = onClose;
    closeOnEscapeRef.current = closeOnEscape;
  });

  useEffect(() => {
    trackInputModality();
  }, []);

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || panel == null) {
      return undefined;
    }

    const entry = {};
    overlayStack.push(entry);
    const opener = returnFocusRef?.current ?? (document.activeElement as HTMLElement | null);

    const releaseModal = modal ? chainCleanups(lockBodyScroll(), inertPageBehind(panel, container), trapFocus(panel)) : noop;
    // Move focus in on the next frame (the panel is mid-entrance), unless the user has already put it
    // somewhere: inside the panel, or elsewhere in the page beside a non-modal panel.
    let releaseStart: () => void = noop;
    let releaseLate: () => void = noop;
    const initialFocusFrame = window.requestAnimationFrame(() => {
      const active = document.activeElement;
      const free = active == null || active === document.body || active === opener;
      if (startAt?.(panel) != null && (free || panel.contains(active))) {
        releaseStart = startOnTitle(panel, () => startAt(panel));
        return;
      }
      // A notice the app focused in the same effect pass reads as the opener here: it keeps the focus.
      if (free && !(startAt != null && isReadingPlace(active, panel))) {
        focusInitialElement(panel, initialFocus);
        if (startAt != null) {
          releaseLate = startLate(panel, document.activeElement, () => startAt(panel), () => {
            releaseStart();
            releaseStart = startOnTitle(panel, () => startAt(panel));
          });
        }
      }
      if (startAt != null) releaseStart = startOnTallNotice(panel);
    });

    function handleKeyDown(event: KeyboardEvent) {
      // An Escape during text composition (IME) cancels the composition, not the overlay.
      if (event.key !== "Escape" || event.isComposing || event.defaultPrevented || overlayStack.at(-1) !== entry) {
        return;
      }
      if (!closeOnEscapeRef.current) return;
      event.preventDefault();
      onCloseRef.current();
    }
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.cancelAnimationFrame(initialFocusFrame);
      releaseLate();
      releaseStart();
      overlayStack.splice(overlayStack.indexOf(entry), 1);
      releaseModal();
      restoreFocus(panel, opener);
    };
  }, [container, initialFocus, modal, open, panelRef, returnFocusRef, startAt]);
}

function noop() {}

function chainCleanups(...cleanups: Array<() => void>): () => void {
  return () => {
    for (const cleanup of cleanups.reverse()) cleanup();
  };
}

/** Return focus on close, unless the user already moved it somewhere else in the page. */
function restoreFocus(panel: HTMLElement, opener: HTMLElement | null) {
  const active = document.activeElement;
  const focusLeftPanel = active != null && active !== document.body && !panel.contains(active);
  if (focusLeftPanel) return;

  if (opener != null && opener.isConnected && opener !== document.body) {
    opener.focus();
    return;
  }
  // No opener to return to. Move focus once the page is un-inert and the close has committed,
  // so it is not dropped to <body>.
  focusMainContent();
  window.requestAnimationFrame(() => {
    const now = document.activeElement;
    if (now == null || now === document.body || panel.contains(now)) focusMainContent();
  });
}

let lastModality: "pointer" | "keyboard" = "keyboard";
let modalityTracked = false;

/**
 * Remember whether the last press was a pointer or a key (listens once, on the document, capturing) — so
 * a dialog opened by a mouse can move focus into its first field without drawing the keyboard ring.
 */
export function trackInputModality(): void {
  if (modalityTracked || typeof document === "undefined") return;
  modalityTracked = true;
  document.addEventListener(
    "pointerdown",
    () => {
      lastModality = "pointer";
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      lastModality = "keyboard";
    },
    true,
  );
}

export function lastInputModality(): "pointer" | "keyboard" {
  return lastModality;
}
