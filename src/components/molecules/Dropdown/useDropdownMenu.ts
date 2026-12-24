import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { floatingRepositionEvent } from "../../../lib/floatingReposition";
import { useReportNestedMenuOpen } from "../../../lib/nestedMenu";

export type DropdownMenuRow = { label: string; disabled?: boolean };

/**
 * Where keyboard focus lives while the menu is open.
 * - `trigger`: focus stays on the trigger, which names the active row with `aria-activedescendant`
 *   (a select-only combobox: **Select**).
 * - `items`: focus moves onto the rows (roving focus: the menu-button pattern for action menus and
 *   menus of links). `aria-activedescendant` is not allowed on a `button`.
 */
export type DropdownMenuFocus = "trigger" | "items";

export type DropdownMenuOpenAt = "first" | "last" | "initial" | number;

export interface DropdownMenuOptions {
  /** Rows in order. Labels drive type-ahead; disabled rows are skipped by the keyboard. */
  rows: readonly DropdownMenuRow[];
  /** The focusable trigger. Focus returns here on Escape. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Positions the menu against the trigger (or a wider shell); called on open, scroll and resize. */
  measure: () => CSSProperties | null;
  focus: DropdownMenuFocus;
  /**
   * Row the menu opens on: the selected option of a **Select**, the checked row of a **MoreMenu**. Default: the first
   * enabled row (with `items` focus, ↑ on the trigger then opens on the last).
   */
  initialIndex?: number;
  /** `trigger` focus only: Enter or Space on the trigger chooses the active row. */
  onChoose?: (index: number) => void;
  /**
   * `trigger` focus only: the trigger is a text field (**Combobox**). Typed characters, Space, Home and
   * End belong to the field, so there is no type-ahead and only ↓ / ↑ open the menu; Enter chooses.
   */
  editable?: boolean;
}

const typeAheadResetMs = 500;

/** What a press focuses on its own: a control, a link, a field, or an element in the tab order. */
const focusTakingSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable=""], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/** After the press that closed a menu (pointer up, or a cancelled press): focus the trigger if it is still there. */
function returnFocusAfterPress(triggerRef: RefObject<HTMLElement | null>) {
  const restore = () => {
    document.removeEventListener("pointerup", onEnd, true);
    document.removeEventListener("pointercancel", onEnd, true);
    // After the press's own focus change (mousedown) and its click.
    setTimeout(() => {
      const trigger = triggerRef.current;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    }, 0);
  };
  const onEnd = () => restore();
  document.addEventListener("pointerup", onEnd, true);
  document.addEventListener("pointercancel", onEnd, true);
}

/**
 * Open state, dismissal, keyboard, and position for every WMDS dropdown menu (Select, MoreMenu,
 * Breadcrumb, Tab and SiteNav More). Spread `rootProps` on an element that wraps the trigger and the
 * menu (a portaled menu still counts: React events bubble through portals).
 *
 * Dismissal: Escape (handled here, `preventDefault` so an enclosing Dialog or Sheet stays open), a
 * pointer press outside, focus leaving (Tab), and choosing a row. Scroll and resize reposition the menu.
 */
export function useDropdownMenu({
  rows,
  triggerRef,
  measure,
  focus,
  initialIndex,
  onChoose,
  editable = false,
}: DropdownMenuOptions) {
  const menuId = useId();
  const rootRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<Array<HTMLElement | null>>([]);
  const typeAhead = useRef({ text: "", at: 0 });
  /** Where the pointer last moved over a row, to tell a real move from a scroll under it. */
  const pointerAt = useRef<{ x: number; y: number } | null>(null);
  /** The active row changed because the pointer moved onto it: the list must not scroll under the pointer. */
  const movedByPointer = useRef(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuStyle, setMenuStyle] = useState<CSSProperties | null>(null);

  // A Popover around the menu leaves Escape and a press outside to the menu while it is open.
  useReportNestedMenuOpen(open);

  const measureRef = useRef(measure);
  useEffect(() => {
    measureRef.current = measure;
  });

  const rowId = useCallback((index: number) => `${menuId}-row-${index}`, [menuId]);

  const resolveIndex = useCallback(
    (at: DropdownMenuOpenAt) => {
      if (typeof at === "number") return at;
      if (at === "last") return stepEnabled(rows, rows.length, -1);
      if (at === "initial" && initialIndex != null && initialIndex >= 0 && !rows[initialIndex]?.disabled) {
        return initialIndex;
      }
      return stepEnabled(rows, -1, 1);
    },
    [initialIndex, rows],
  );

  const openMenu = useCallback(
    (at: DropdownMenuOpenAt = "initial") => {
      setMenuStyle(measureRef.current());
      setActiveIndex(resolveIndex(at));
      setOpen(true);
      // Safari doesn't focus a button on a press: a menu opened by the mouse would leave focus on the page, so
      // Escape and the arrows would never reach the trigger (and Escape would close a Dialog or Sheet around it).
      // The trigger takes focus here; a menu with focus on its rows moves it there anyway.
      if (focus === "trigger") {
        const trigger = triggerRef.current;
        if (trigger != null && !trigger.contains(document.activeElement)) trigger.focus({ preventScroll: true });
      }
    },
    [focus, resolveIndex, triggerRef],
  );

  const close = useCallback(
    ({ returnFocus = false }: { returnFocus?: boolean } = {}) => {
      setOpen(false);
      setMenuStyle(null);
      typeAhead.current = { text: "", at: 0 };
      if (returnFocus) triggerRef.current?.focus();
    },
    [triggerRef],
  );

  const toggle = useCallback(() => (open ? close() : openMenu()), [close, open, openMenu]);

  // Follow the trigger while open.
  useLayoutEffect(() => {
    if (!open) return undefined;
    const reposition = () => setMenuStyle(measureRef.current());
    // The visual viewport resizes when a phone's on-screen keyboard opens or closes; the window doesn't.
    const viewport = window.visualViewport;
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    // The anchor moved on its own (a Dialog card moving above a phone keyboard).
    window.addEventListener(floatingRepositionEvent, reposition);
    viewport?.addEventListener("resize", reposition);
    viewport?.addEventListener("scroll", reposition);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener(floatingRepositionEvent, reposition);
      viewport?.removeEventListener("resize", reposition);
      viewport?.removeEventListener("scroll", reposition);
    };
  }, [open]);

  // A press outside the root and the menu closes it. `pointerdown` covers mouse, touch, and pen.
  useEffect(() => {
    if (!open) return undefined;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (isInside(target)) return;
      // Focus was on a row, which goes with the menu: unless the press lands on something that takes focus,
      // the focus goes back to the trigger once the press is over (the browser moves it on the press).
      const panel = menuRef.current?.closest("[data-dropdown-panel]") ?? menuRef.current;
      const focusInMenu = panel?.contains(document.activeElement) === true;
      const takesFocus = target instanceof Element && target.closest(focusTakingSelector) != null;
      close();
      if (focusInMenu && !takesFocus) returnFocusAfterPress(triggerRef);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  });

  // Roving focus: the active row holds focus.
  useLayoutEffect(() => {
    if (!open || focus !== "items" || menuStyle == null) return;
    rowRefs.current[activeIndex]?.focus({ preventScroll: true });
  }, [activeIndex, focus, menuStyle, open]);

  // Keep the active row in view in a long menu.
  useLayoutEffect(() => {
    if (!open || focus !== "trigger") return;
    rowRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, focus, open]);

  // The same for roving focus, which moves without scrolling (the page must stay put). Only the list scrolls, and
  // not again when the menu is measured anew, so a wheel or a finger can leave the active row behind.
  const placed = menuStyle != null;
  useLayoutEffect(() => {
    const byPointer = movedByPointer.current;
    movedByPointer.current = false;
    if (!open || focus !== "items" || !placed || byPointer) return;
    const list = menuRef.current;
    const row = rowRefs.current[activeIndex];
    if (list == null || row == null) return;
    const view = list.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    // The first row brings what stands over it (a header, a group's label) back too.
    if (activeIndex === 0) list.scrollTop = 0;
    else if (box.top < view.top) list.scrollTop -= view.top - box.top;
    else if (box.bottom > view.bottom) list.scrollTop += box.bottom - view.bottom;
  }, [activeIndex, focus, open, placed]);

  function isInside(node: Node | null) {
    // The menu element scrolls inside its panel; a press on the panel's border is inside too.
    const panel = menuRef.current?.closest("[data-dropdown-panel]") ?? menuRef.current;
    return node != null && (rootRef.current?.contains(node) === true || panel?.contains(node) === true);
  }

  function matchTypeAhead(key: string): number | null {
    const now = Date.now();
    const state = typeAhead.current;
    state.text = now - state.at > typeAheadResetMs ? key : state.text + key;
    state.at = now;
    const query = state.text.toLowerCase();
    // A repeated single letter cycles through rows starting with it.
    const cycling = query.length > 1 && [...query].every((char) => char === query[0]);
    const needle = cycling ? query[0] : query;
    const start = open ? activeIndex + (cycling || query.length === 1 ? 1 : 0) : 0;
    for (let offset = 0; offset < rows.length; offset += 1) {
      const index = (start + offset) % rows.length;
      const row = rows[index];
      if (row != null && !row.disabled && row.label.toLowerCase().startsWith(needle)) return index;
    }
    return null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    const isPrintable = key.length === 1 && key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey;
    const onTrigger = triggerRef.current?.contains(event.target as Node) === true;

    if (editable) {
      handleEditableKeyDown(event, onTrigger);
      return;
    }

    if (!open) {
      if (!onTrigger) return;
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault();
        openMenu(focus === "trigger" || initialIndex != null ? "initial" : key === "ArrowDown" ? "first" : "last");
      } else if (focus === "trigger" && (key === "Home" || key === "End")) {
        event.preventDefault();
        openMenu(key === "Home" ? "first" : "last");
      } else if (focus === "trigger" && (key === "Enter" || key === " ")) {
        event.preventDefault();
        openMenu();
      } else if (focus === "trigger" && isPrintable) {
        const match = matchTypeAhead(key);
        if (match != null) openMenu(match);
      }
      return;
    }

    switch (key) {
      case "Escape":
        event.preventDefault();
        close({ returnFocus: true });
        return;
      case "Tab":
        // A menu in a portal sits at the end of the page: Tab moves on from the trigger, as from a menu beside it.
        if (focus === "items" && menuRef.current != null && rootRef.current?.contains(menuRef.current) === false) {
          triggerRef.current?.focus();
        }
        close();
        return;
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((current) => stepEnabled(rows, current, key === "ArrowDown" ? 1 : -1));
        return;
      case "Home":
      case "End":
        event.preventDefault();
        setActiveIndex(resolveIndex(key === "Home" ? "first" : "last"));
        return;
      case "Enter":
      case " ":
        if (focus === "trigger") {
          event.preventDefault();
          if (!rows[activeIndex]?.disabled) onChoose?.(activeIndex);
        } else if (key === " " && !onTrigger) {
          // A focused row is a button or a link; Space should choose it like Enter does.
          event.preventDefault();
          rowRefs.current[activeIndex]?.click();
        }
        return;
      default:
        if (isPrintable) {
          const match = matchTypeAhead(key);
          if (match != null) setActiveIndex(match);
        }
    }
  }

  function handleEditableKeyDown(event: KeyboardEvent<HTMLElement>, onTrigger: boolean) {
    const { key } = event;
    if (!open) {
      if (onTrigger && (key === "ArrowDown" || key === "ArrowUp")) {
        event.preventDefault();
        openMenu(key === "ArrowDown" ? "initial" : "last");
      }
      return;
    }
    switch (key) {
      case "Escape":
        event.preventDefault();
        close({ returnFocus: true });
        return;
      case "Tab":
        close();
        return;
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        // From no active row (-1, the text changed since the results came), ↓ goes to the first row and ↑ to the last.
        setActiveIndex((current) =>
          current < 0
            ? key === "ArrowDown"
              ? stepEnabled(rows, -1, 1)
              : stepEnabled(rows, rows.length, -1)
            : stepEnabled(rows, current, key === "ArrowDown" ? 1 : -1),
        );
        return;
      case "Enter":
        event.preventDefault();
        // No active row (-1): Enter picks nothing.
        if (rows.length > 0 && activeIndex >= 0 && !rows[activeIndex]?.disabled) onChoose?.(activeIndex);
        return;
      default:
    }
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (open && !isInside(event.relatedTarget as Node | null)) close();
  }

  return {
    open,
    activeIndex,
    menuStyle,
    openMenu,
    close,
    toggle,
    /** Set the active row; -1 is none (no `aria-activedescendant`, Enter picks nothing). */
    setActiveIndex,
    /** Measure the menu's position again — after its content changed size. */
    reposition: () => {
      if (open) setMenuStyle(measureRef.current());
    },
    rootProps: {
      ref: (node: HTMLElement | null) => {
        rootRef.current = node;
      },
      onKeyDown: handleKeyDown,
      onBlur: handleBlur,
    },
    triggerProps: {
      "aria-expanded": open,
      "aria-controls": open ? menuId : undefined,
      "aria-activedescendant": focus === "trigger" && open && activeIndex >= 0 ? rowId(activeIndex) : undefined,
    },
    menuProps: {
      id: menuId,
      ref: (node: HTMLElement | null) => {
        menuRef.current = node;
      },
      style: menuStyle ?? undefined,
    },
    rowProps: (index: number) => ({
      id: rowId(index),
      ref: (node: HTMLElement | null) => {
        rowRefs.current[index] = node;
      },
      tabIndex: -1,
      active: index === activeIndex,
      // The pointer moves the one active row (and with it aria-activedescendant or focus); there is no
      // separate hover fill. Movement only: a list that scrolls under a still pointer (↓ / ↑ scrolling
      // the active row into view) fires enter events but no pointermove, so it never takes the row back.
      // Touch has no hover, and a finger dragging the list is a scroll, not a choice.
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        if (event.pointerType === "touch") return;
        // WebKit fires pointermove when content scrolls under a still pointer; the pointer itself
        // hasn't moved, so its client position is the same.
        const last = pointerAt.current;
        pointerAt.current = { x: event.clientX, y: event.clientY };
        if (last != null && last.x === event.clientX && last.y === event.clientY) return;
        if (rows[index]?.disabled) return;
        if (index !== activeIndex) movedByPointer.current = true;
        setActiveIndex((current) => (current === index ? current : index));
      },
    }),
  };
}

/** The next enabled row from `from` in `direction`, wrapping; `from` itself if none is enabled. */
export function stepEnabled(rows: readonly DropdownMenuRow[], from: number, direction: 1 | -1): number {
  const count = rows.length;
  if (count === 0) return 0;
  for (let step = 1; step <= count; step += 1) {
    const index = (((from + direction * step) % count) + count) % count;
    if (!rows[index]?.disabled) return index;
  }
  return Math.min(Math.max(from, 0), count - 1);
}
