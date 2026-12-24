import type { Variants } from "motion/react";
import { cn } from "../../../lib/cn";
import { motionTransitionProp } from "../../../lib/motion";
import {
  cardBaseClasses,
  cardLayoutShellClasses,
  cardLayoutShellTopClasses,
} from "../../molecules/Card/cardStyles";
import {
  dialogBackdropClasses,
  dialogOutsideClasses,
  dialogOutsideInkClasses,
  overlayPanelFooterDelineatedInnerClasses,
  overlayPanelForcedEdgeClasses,
  overlayPanelFooterDelineatedShellClasses,
} from "../Dialog/dialogStyles";

export const sheetSides = ["bottom", "end", "start"] as const;

export type SheetSide = (typeof sheetSides)[number];

/** When the line under the header shows. */
export type SheetHeaderRule = "always" | "scrolled";

export const sheetSizes = ["sm", "md", "lg"] as const;

export type SheetSize = (typeof sheetSizes)[number];

/**
 * Viewport inset on the **opposite** edge from entry — mobile only (`16px`).
 * `bottom` and `start` keep a scrim strip; `end` is full-screen below `md` (no inset).
 */
export const sheetOverlayInsetClasses: Record<SheetSide, string> = {
  bottom: "pt-4 md:pt-0",
  end: "",
  start: "pr-4 md:pr-0",
};

/** Full-viewport stack — scrim + edge-attached panel. */
export const sheetOverlayRootClasses: Record<SheetSide, string> = {
  bottom: cn(
    "fixed inset-0 z-[100] flex flex-col justify-end",
    sheetOverlayInsetClasses.bottom,
  ),
  end: cn(
    "fixed inset-0 z-[100] flex flex-row justify-end",
    sheetOverlayInsetClasses.end,
  ),
  start: cn(
    "fixed inset-0 z-[100] flex flex-row justify-start",
    sheetOverlayInsetClasses.start,
  ),
};

export { dialogBackdropClasses as sheetBackdropClasses };

/** Lighter scrim for the `end` side sheet — the page stays readable behind the rail. */
export const sheetEndBackdropClasses = cn(dialogBackdropClasses, "bg-overlay/50");

/** Cross-axis size — width on side sheets, max-height on bottom. */
export const sheetPanelSizeClasses: Record<SheetSide, Record<SheetSize, string>> = {
  bottom: {
    sm: "max-h-[min(40vh,100%)]",
    md: "max-h-[min(60vh,100%)]",
    lg: "max-h-[min(85vh,100%)]",
  },
  end: {
    sm: "w-full md:max-w-sm",
    md: "w-full md:max-w-md",
    lg: "w-full md:max-w-lg",
  },
  start: {
    sm: "w-full max-w-sm",
    md: "w-full max-w-md",
    lg: "w-full max-w-lg",
  },
};

export const sheetPanelBaseClasses = [
  cardBaseClasses,
  cardLayoutShellClasses,
  cardLayoutShellTopClasses(),
  "max-h-full min-h-0 bg-surface shadow-soft-card",
  overlayPanelForcedEdgeClasses,
].join(" ");

/** Edge-attached shell — radius on the inner edge only (not floating). `end` has none below `md` (full-screen). */
export const sheetPanelPlacementClasses: Record<SheetSide, string> = {
  bottom: "w-full rounded-t-2xl",
  end: "h-full w-full rounded-none md:rounded-l-2xl",
  start: "h-full w-full rounded-r-2xl",
};

/** @deprecated Use {@link overlayPanelFooterDelineatedShellClasses} + hairline + inner row. */
export const sheetPanelFooterShellClasses = overlayPanelFooterDelineatedShellClasses;

/** @deprecated Use {@link overlayPanelFooterDelineatedInnerClasses}. */
export const sheetPanelFooterInnerClasses = overlayPanelFooterDelineatedInnerClasses;

export { overlayPanelFooterHairlineClasses as sheetPanelFooterHairlineClasses } from "../Dialog/dialogStyles";

/** Scrollable body region between header and footer. */
export { overlayPanelBodyScrollClasses as sheetBodyScrollClasses } from "../Dialog/dialogStyles";

/** Motion panel variants — medium tier slide from edge. */
export function sheetPanelMotionVariants(side: SheetSide): Variants {
  switch (side) {
    case "end":
      return {
        hidden: { x: "100%" },
        visible: { x: 0 },
        exit: { x: "100%" },
      };
    case "start":
      return {
        hidden: { x: "-100%" },
        visible: { x: 0 },
        exit: { x: "-100%" },
      };
    default:
      return {
        hidden: { y: "100%" },
        visible: { y: 0 },
        exit: { y: "100%" },
      };
  }
}

export function sheetPanelMotionTransition(side: SheetSide) {
  return motionTransitionProp(side === "bottom" ? "medium" : "medium-max");
}

/** Bottom padding that clears the home indicator — full-screen `end` sheet, below `md`. */
export const sheetSafeAreaBottomClasses = "max-md:pb-[max(1rem,env(safe-area-inset-bottom))]";

/** Slide-free variants — reduced motion fades only. */
export const sheetPanelReducedMotionVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * The element with `role="dialog"`: a column at the sheet's edge that holds the sliding panel and the
 * **Sheet.Outside** slot. It never moves (the panel inside slides), so the slot sits on the scrim
 * beside the panel instead of inside its clipped, transformed box. Side sheets take their width here.
 */
export const sheetDialogColumnClasses: Record<SheetSide, string> = {
  bottom: "relative z-[1] flex max-h-full min-h-0 w-full flex-col",
  end: "relative z-[1] flex h-full min-h-0 flex-col",
  start: "relative z-[1] flex h-full min-h-0 flex-col",
};

/** Width on the column for side sheets (the panel fills it); none for `bottom`. */
export const sheetDialogColumnSizeClasses: Record<SheetSide, Record<SheetSize, string>> = {
  bottom: { sm: "", md: "", lg: "" },
  end: sheetPanelSizeClasses.end,
  start: sheetPanelSizeClasses.start,
};

/** The panel inside the column: `bottom` keeps its max-height; side panels fill the column's height. */
export const sheetPanelInColumnClasses: Record<SheetSide, Record<SheetSize, string>> = {
  bottom: sheetPanelSizeClasses.bottom,
  end: { sm: "min-h-0 flex-1", md: "min-h-0 flex-1", lg: "min-h-0 flex-1" },
  start: { sm: "min-h-0 flex-1", md: "min-h-0 flex-1", lg: "min-h-0 flex-1" },
};

/**
 * **Sheet.Outside** slot — on the scrim at the panel's free edge: 12px above a bottom sheet (drawn
 * first, tabbed last), under a side sheet's panel above the window's bottom (or its safe area).
 * Collapsed while empty, so a sheet without it looks the same.
 */
export const sheetOutsideSlotClasses: Record<SheetSide, string> = {
  bottom: "pointer-events-none order-first flex shrink-0 justify-center px-4 pb-3 empty:!hidden",
  end: "pointer-events-none flex shrink-0 justify-center px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] empty:!hidden",
  start:
    "pointer-events-none flex shrink-0 justify-center px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] empty:!hidden",
};

/**
 * The **Sheet.Outside** pill is **Dialog.Outside**'s: the page's text colour as its ground and the page
 * colour as its ink, so it reads on the scrim in both themes; each direct child a 44px-tall hit area.
 */
export { dialogOutsideClasses as sheetOutsideClasses, dialogOutsideInkClasses as sheetOutsideInkClasses };
