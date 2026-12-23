import type { CSSProperties, ReactNode } from "react";
import {
  dropdownItemEndClasses,
  dropdownItemMeasureButtonClasses,
  dropdownItemMeasureLabelClasses,
  dropdownItemSelectedCheckClasses,
  dropdownItemStartClasses,
  dropdownMenuOffsetPx,
} from "./dropdownStyles";

/** Max fraction of menu width that may extend outside the boundary shell. */
export const dropdownMenuMaxOutsideFraction = 0.5;

export type DropdownMenuMeasureRow = {
  label: string;
  start?: ReactNode;
  end?: ReactNode;
  /** Reserve the tick's 16px at the end, also where a narrower `end` stands now (the tick takes its place). */
  selectionCheck?: boolean;
  /** Width (px) of the slot as drawn, once it is: a leading picture wider than an icon, an `end` that is not text. */
  startWidth?: number;
  endWidth?: number;
};

export type DropdownMenuAlign = "start" | "end";

/** `content` — menu width from widest row (**MoreMenu**). `at-least-trigger` — never narrower than anchor (**Select**). */
export type DropdownMenuWidthMode = "content" | "at-least-trigger";

export type DropdownMenuMeasureOptions = {
  align?: DropdownMenuAlign;
  widthMode?: DropdownMenuWidthMode;
};

let measureHost: HTMLDivElement | null = null;

function getMeasureHost(): HTMLDivElement {
  if (measureHost == null) {
    measureHost = document.createElement("div");
    measureHost.style.cssText =
      "position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none";
    document.body.appendChild(measureHost);
  }
  return measureHost;
}

/**
 * Nearest layout shell — **Card** `data-layout="shell"`, else the viewport.
 */
export function findDropdownMenuBoundary(trigger: HTMLElement): DOMRect {
  let node: HTMLElement | null = trigger.parentElement;
  while (node != null && node !== document.documentElement) {
    if (node.dataset.layout === "shell") {
      return node.getBoundingClientRect();
    }
    node = node.parentElement;
  }
  return document.documentElement.getBoundingClientRect();
}

function clampMenuLeft(left: number, menuWidth: number, boundary: DOMRect): number {
  const maxOutside = menuWidth * dropdownMenuMaxOutsideFraction;
  const minLeft = boundary.left - maxOutside;
  const maxLeft = boundary.right + maxOutside - menuWidth;
  if (minLeft > maxLeft) {
    return minLeft;
  }
  return Math.min(Math.max(left, minLeft), maxLeft);
}

/** An icon's or the tick's slot: 16px (1rem), or `width` as drawn. A "✓" character is narrower than the tick. */
function appendMeasureIconSlot(button: HTMLButtonElement, className: string, width?: number) {
  const slot = document.createElement("span");
  slot.className = className;
  const icon = document.createElement("span");
  icon.className = "size-4 shrink-0";
  if (width != null) icon.style.width = `${width}px`;
  slot.appendChild(icon);
  button.appendChild(slot);
}

function measureDropdownMenuRowWidth(row: DropdownMenuMeasureRow): number {
  const host = getMeasureHost();
  const button = document.createElement("button");
  button.type = "button";
  button.className = dropdownItemMeasureButtonClasses;

  if (row.start != null) {
    appendMeasureIconSlot(button, dropdownItemStartClasses, row.startWidth);
  }

  const label = document.createElement("span");
  label.className = dropdownItemMeasureLabelClasses;
  label.textContent = row.label;
  button.appendChild(label);

  if (row.end != null) {
    const end = document.createElement("span");
    end.className = dropdownItemEndClasses;
    end.textContent = typeof row.end === "string" ? row.end : "⌘K";
    if (row.selectionCheck) end.style.minWidth = "1rem";
    if (row.endWidth != null) end.style.width = `${row.endWidth}px`;
    button.appendChild(end);
  } else if (row.selectionCheck) {
    appendMeasureIconSlot(button, dropdownItemSelectedCheckClasses);
  }

  host.replaceChildren(button);
  return Math.ceil(button.getBoundingClientRect().width);
}

/** Widest row — labels, optional start, check or end meta. Includes the menu's inset and its border. */
export function measureDropdownMenuContentWidth(rows: DropdownMenuMeasureRow[]): number {
  if (rows.length === 0) {
    return 0;
  }

  let widestRow = 0;
  for (const row of rows) {
    widestRow = Math.max(widestRow, measureDropdownMenuRowWidth(row));
  }

  // Each side: the list's p-0.5 (0.125rem, so it grows with the text) and the panel's 1px border.
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return Math.ceil(widestRow + 0.25 * rem + 2);
}

export function measureDropdownMenuStyle(
  trigger: HTMLElement,
  rows: DropdownMenuMeasureRow[],
  alignOrOptions: DropdownMenuAlign | DropdownMenuMeasureOptions = "start",
): CSSProperties {
  const options =
    typeof alignOrOptions === "string" ? { align: alignOrOptions } : alignOrOptions;
  const align = options.align ?? "start";
  const widthMode = options.widthMode ?? "at-least-trigger";

  const rect = trigger.getBoundingClientRect();
  const boundary = findDropdownMenuBoundary(trigger);
  const triggerWidth = rect.width;
  const contentWidth = measureDropdownMenuContentWidth(rows);
  // Never wider than the window less 8px a side (a phone at 200% text): the labels wrap instead.
  const windowWidth = document.documentElement.clientWidth;
  const room = Math.max(0, windowWidth - 2 * menuViewportMarginPx);
  const menuWidth = Math.min(
    room,
    widthMode === "content" ? contentWidth : Math.max(contentWidth, triggerWidth),
  );

  let left = rect.left;
  if (align === "end") {
    left = rect.right - menuWidth;
  } else if (menuWidth > triggerWidth) {
    const triggerCenter = rect.left + triggerWidth / 2;
    const boundaryCenter = boundary.left + boundary.width / 2;
    if (triggerCenter > boundaryCenter) {
      left = rect.right - menuWidth;
    }
  }

  left = clampMenuLeft(left, menuWidth, boundary);
  // Whatever the shell allows, the menu stays inside the window, 8px from each side.
  left = Math.min(Math.max(left, menuViewportMarginPx), windowWidth - menuViewportMarginPx - menuWidth);

  return {
    position: "fixed",
    top: rect.bottom + dropdownMenuOffsetPx,
    left,
    width: menuWidth,
    minWidth: Math.min(room, widthMode === "content" ? contentWidth : triggerWidth),
  };
}

/** The default menu height (Tailwind `max-h-60`), and the least it shrinks to: two rows. */
const menuMaxHeightPx = 240;
const menuMinHeightPx = 96;

/** The least a menu shrinks to: about two rows. */
export const dropdownMenuMinHeightPx = menuMinHeightPx;

/** Space kept between the menu and the edge of the visible viewport. */
const menuViewportMarginPx = 8;
/** The space kept between a list and the edge of the visible viewport (px). */
export const dropdownMenuViewportMarginPx = menuViewportMarginPx;

/** The side a listbox prefers; it flips to the other when it doesn't fit and the other has more room. */
export type DropdownMenuSide = "bottom" | "top";

export type DropdownViewport = { top: number; bottom: number; layoutHeight: number };

/**
 * Where a listbox goes and how tall it may be (**Select**, **Combobox**). Below the anchor by default
 * (`side="top"`: above, flipping below on the same rule); above it when the list doesn't fit below and there is more room above (a field near the bottom of a
 * dialog, a bar fixed to the bottom of a phone screen). Never past the visible viewport, so on a phone it
 * ends above the on-screen keyboard and scrolls inside (the visual viewport shrinks when the keyboard
 * opens). `contentHeight` is the list's natural height, once it has rendered.
 */
export function dropdownMenuPlacement(
  anchor: { top: number; bottom: number },
  viewport: DropdownViewport,
  contentHeight: number | null,
  side: DropdownMenuSide = "bottom",
  /**
   * Stay below whenever at least this much room is there (px), and scroll inside — a field in a dialog,
   * where a list above would cover the field's label and the fields over it. Ignored with `side="top"`.
   */
  stayBelowAt?: number,
  /** The tallest the list may be (px). Default 240 (`max-h-60`). */
  maxHeight: number = menuMaxHeightPx,
  /** The space between the anchor and the list (px). Default 4. */
  offset: number = dropdownMenuOffsetPx,
): CSSProperties {
  const below = viewport.bottom - anchor.bottom - offset - menuViewportMarginPx;
  const above = anchor.top - viewport.top - offset - menuViewportMarginPx;
  const wanted = Math.min(maxHeight, contentHeight ?? maxHeight);
  const clamp = (room: number) => Math.max(menuMinHeightPx, Math.min(maxHeight, Math.floor(room)));
  // `side="top"` prefers above and flips below only when the list doesn't fit above and there is more room below.
  const placeAbove =
    side === "top"
      ? !(above < wanted && below > above)
      : below < wanted && above > below && !(stayBelowAt != null && below >= stayBelowAt);
  if (placeAbove) {
    // Anchored by its bottom edge just above the anchor, so a short list sits against it.
    return { top: "auto", bottom: viewport.layoutHeight - anchor.top + offset, maxHeight: clamp(above) };
  }
  return { maxHeight: clamp(below) };
}

/** The visible viewport (less an on-screen keyboard) in layout-viewport coordinates. */
export function readDropdownViewport(): DropdownViewport {
  const viewport = window.visualViewport;
  return {
    top: viewport?.offsetTop ?? 0,
    bottom: viewport != null ? viewport.offsetTop + viewport.height : window.innerHeight,
    layoutHeight: window.innerHeight,
  };
}
