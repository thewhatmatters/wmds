import { isValidElement, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { measureDropdownMenuStyle, type DropdownMenuMeasureRow } from "./dropdownMenuPosition";
import { resolveOverflow } from "./resolveOverflow";
import { useDropdownMenu, type DropdownMenuRow } from "./useDropdownMenu";

export interface OverflowMenuOptions {
  /** Every item's stable id, in order. */
  ids: readonly string[];
  /** The current item: it stays visible, promoted into the last slot before More. */
  activeId: string;
  /** The More menu's rows for the items that don't fit (a SiteNav menu flattens into several). */
  toMenuRows: (overflowIds: readonly string[]) => DropdownMenuRow[];
  /** How to size the menu (slots, counts, a check). Default: the rows' labels. */
  toMeasureRows?: (overflowIds: readonly string[]) => DropdownMenuMeasureRow[];
  /** Pixels of the row the items can't use — a track's padding around them (Tab `variant="pill"`). */
  trackInset?: number;
  /**
   * The row's own width when it is sized from its content (an `auto` grid column, a shrink-wrapped
   * flex item): every item side by side, not only the ones showing. Without it a row that once folded
   * items into More is as wide as what it shows, so it never has room to show them again. Uses
   * `contain: inline-size` with that width as the intrinsic size; the row needs `min-width: 0` to shrink.
   */
  intrinsicWidth?: boolean;
}

/**
 * A row of items that folds what doesn't fit into a More menu: **Tab** and **SiteNav**.
 *
 * Owns the measuring (an offscreen rail of every item plus More, a ResizeObserver on the row, a
 * remeasure once fonts load), the fit ({@link resolveOverflow}), and the More menu's behaviour
 * ({@link useDropdownMenu}, roving focus). Callers render their own items, More button, and rows.
 */
export function useOverflowMenu({
  ids,
  activeId,
  toMenuRows,
  toMeasureRows,
  trackInset = 0,
  intrinsicWidth = false,
}: OverflowMenuOptions) {
  const rowRef = useRef<HTMLElement | null>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const moreMeasureRef = useRef<HTMLElement | null>(null);
  const measureRefs = useRef(new Map<string, HTMLElement>());
  const [visibleIds, setVisibleIds] = useState<readonly string[]>(ids);
  const [overflowIds, setOverflowIds] = useState<readonly string[]>([]);
  /** Every item side by side plus the track's inset — the row's intrinsic width (`intrinsicWidth`). */
  const [fullWidth, setFullWidth] = useState<number | null>(null);
  /** The intrinsic width last written to the row, so a pass can pin the row before it measures it. */
  const fullWidthRef = useRef<number | null>(null);

  const menuRows = toMenuRows(overflowIds);
  const menu = useDropdownMenu({
    rows: menuRows,
    triggerRef: moreRef,
    focus: "items",
    measure: () =>
      moreRef.current == null
        ? null
        : measureDropdownMenuStyle(
            moreRef.current,
            toMeasureRows?.(overflowIds) ?? menuRows.map((row) => ({ label: row.label })),
            { align: "end", widthMode: "content" },
          ),
  });
  const { close } = menu;

  const idsKey = ids.join("\u0000");
  const recalculate = useCallback(() => {
    const row = rowRef.current;
    const more = moreMeasureRef.current;
    if (row == null || more == null) return;

    // Every width from the same box model (getBoundingClientRect), unrounded: a scaled ancestor then
    // scales them all alike, and rounding each item up can't add up to a More that isn't needed.
    const measured = idsKey.split("\u0000").map((id) => ({
      value: id,
      width: measureRefs.current.get(id)?.getBoundingClientRect().width ?? 0,
    }));
    if (measured.some((item) => item.width === 0)) return;
    const total = measured.reduce((sum, item) => sum + item.width, 0) + trackInset;
    const current = fullWidthRef.current;
    const nextFullWidth = current != null && Math.abs(current - total) < 0.5 ? current : total;
    fullWidthRef.current = nextFullWidth;
    setFullWidth(nextFullWidth);

    // A row sized from its content is pinned to the items' last total. When the items change width (a breakpoint
    // in one big resize: 320 to 1440 px), the row is still pinned to the old total, so measuring it now would fold
    // items into More for a frame until the new pin lands. Write the new pin first, then measure: the row's width
    // is then the space the items really have. React writes the same value when it renders.
    if (intrinsicWidth) {
      const pin = `${Math.ceil(nextFullWidth)}px`;
      if (row.style.containIntrinsicInlineSize !== pin) {
        row.style.contain = "inline-size";
        row.style.containIntrinsicInlineSize = pin;
      }
    }

    const result = resolveOverflow(
      measured,
      activeId,
      row.getBoundingClientRect().width,
      more.getBoundingClientRect().width,
      trackInset,
    );
    setVisibleIds(result.visibleValues);
    setOverflowIds(result.overflowValues);
    if (result.overflowValues.length === 0) close();
  }, [activeId, close, idsKey, intrinsicWidth, trackInset]);

  useLayoutEffect(() => {
    recalculate();
    const row = rowRef.current;
    if (row == null) return undefined;
    const observer = new ResizeObserver(recalculate);
    observer.observe(row);
    void document.fonts?.ready.then(recalculate);
    // A window resize is handled before the frame it lands in is drawn: the resize event fires before animation
    // frames and layout, so the new fit is committed there (flushSync) and the frame never shows the old one —
    // More still in the row after it grew past it, or tabs missing after it shrank. The observer's own update
    // renders in a later task, one frame late; it stays for a row that resizes without the window. Committing
    // inside the observer instead would resize the row it observes ("ResizeObserver loop" errors).
    const view = row.ownerDocument.defaultView;
    const onWindowResize = () => flushSync(recalculate);
    view?.addEventListener("resize", onWindowResize);
    return () => {
      observer.disconnect();
      view?.removeEventListener("resize", onWindowResize);
    };
  }, [recalculate]);

  return {
    visibleIds,
    overflowIds,
    menuRows,
    menu,
    moreRef,
    /** Spread on the element whose width the items share; it also wraps More and its menu. */
    rowProps: {
      ...menu.rootProps,
      style:
        intrinsicWidth && fullWidth != null
          ? ({ contain: "inline-size", containIntrinsicInlineSize: `${Math.ceil(fullWidth)}px` } as const)
          : undefined,
      ref: (node: HTMLElement | null) => {
        rowRef.current = node;
        menu.rootProps.ref(node);
      },
    },
    /** Ref for an item's copy in the offscreen measure rail. */
    measureRef: (id: string) => (node: HTMLElement | null) => {
      if (node == null) measureRefs.current.delete(id);
      else measureRefs.current.set(id, node);
    },
    /** Ref for More's copy in the offscreen measure rail. */
    moreMeasureRef: (node: HTMLElement | null) => {
      moreMeasureRef.current = node;
    },
  };
}

/** Plain text of a label, for type-ahead in a More menu. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}
