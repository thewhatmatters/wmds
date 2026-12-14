import { cn } from "../../../lib/cn";
import { cardLayoutShellShapeClasses } from "../../molecules/Card/cardStyles";
import { pageHeaderAppBandHeightClasses } from "../../molecules/PageHeader/pageHeaderStyles";

/** Page canvas — the sidebar sits directly on `bg-body`. */
export const appShellRootClasses = "flex min-h-0 w-full bg-body font-sans text-fg";

export const appShellHeights = ["fill", "viewport"] as const;
export type AppShellHeight = (typeof appShellHeights)[number];

/**
 * `fill` — the parent's height (the parent must have one); `viewport` — the dynamic viewport height, for a
 * shell that is the whole page. Either way the page scrolls inside the shell, not the document.
 */
export const appShellHeightClasses: Record<AppShellHeight, string> = {
  fill: "h-full",
  viewport: "h-dvh",
};

/** Sidebar column from `lg`; below it the same content opens in a start **Sheet**. */
export const appShellSidebarClasses = "flex h-full min-h-0 w-60 shrink-0 flex-col pt-2 max-lg:!hidden";

/** Same 56px band token as the title bar — their bottom edges align. */
export const appShellBrandClasses = cn(
  "box-border flex shrink-0 items-center gap-2 px-4",
  pageHeaderAppBandHeightClasses,
);

export const appShellSidebarBodyClasses = "min-h-0 flex-1 overflow-y-auto";

/** Pinned under the scrolling nav — the same 16px inset as the brand row. */
export const appShellSidebarFooterClasses = "box-border shrink-0 px-4 py-3";

/** 8px inset around the raised surface (and a docked aside beside it, 8px apart). */
export const appShellCanvasClasses = "flex min-h-0 min-w-0 flex-1 gap-2 p-2";

/**
 * `asideMode="docked"` from `lg`: a second raised surface beside the page, which narrows to make room,
 * so the page stays visible and usable while the aside is open (live controls, a font panel).
 */
export const appShellAsideDockedClasses = cn(
  "flex min-h-0 w-80 shrink-0 flex-col overflow-hidden bg-surface shadow-soft-card",
  cardLayoutShellShapeClasses.rounded,
);

/** Raised surface — the Card shell radius and the soft card shadow. */
export const appShellSurfaceClasses = cn(
  "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface shadow-soft-card",
  cardLayoutShellShapeClasses.rounded,
);

export const appShellMainClasses =
  "min-h-0 flex-1 overflow-y-auto px-[var(--grid-margin)] py-6 focus-visible:outline-none";

export const appShellToggleDesktopClasses = "max-lg:!hidden";

export const appShellToggleMobileClasses = "lg:!hidden";

export const appShellSheetBodyClasses = "flex h-full min-h-0 flex-col";

/** Full-width band under the title bar: a view toolbar for the page (and an inset aside below it). */
export const appShellToolbarClasses = "shrink-0 border-b border-border";

/** `asideMode="inset"`: the page body and the floating aside side by side, under the toolbar. */
export const appShellInsetRowClasses = "flex min-h-0 flex-1";

/**
 * `asideMode="inset"` from `lg`: a raised card floating inside the page surface, 12px from its end and
 * bottom edges; the page body narrows beside it, never covered.
 */
export const appShellAsideInsetClasses =
  "mb-3 me-3 mt-3 flex min-h-0 w-80 shrink-0 flex-col overflow-hidden rounded-[var(--radius-surface-md)] border border-border bg-surface shadow-lg";

/** Inset aside header: the title bar's 56px band, title and description centred in it. */
export const appShellAsideInsetHeaderClasses = cn("box-border !items-center !py-0 border-b border-border", pageHeaderAppBandHeightClasses);

/**
 * Content rail from `lg`: a full-height column beside the page, `--app-shell-rail-width` wide (at most half
 * the shell). Sticky with the viewport's height when the document scrolls; the shell's height when the
 * shell is a fixed-height frame. Scrolls on its own when its content is taller (its children never shrink
 * to fit, so a card inside keeps its height).
 */
export const appShellRailClasses =
  "sticky top-0 box-border flex h-dvh max-h-full w-[var(--app-shell-rail-width)] max-w-[50%] shrink-0 flex-col self-start overflow-y-auto overscroll-contain max-lg:!hidden [&>*]:shrink-0";

export const appShellRailSurfaceClasses: Record<"body" | "muted", string> = {
  body: "bg-body",
  muted: "bg-muted-surface",
};

/** Below `lg` with a rail strip: one scroller for the strip and the page. */
export const appShellScrollerClasses = "min-h-0 flex-1 overflow-y-auto";

/** The strip's wrapper adds no box (so a StickyHeader inside sticks to the scroller); gone from `lg`. */
export const appShellRailStripClasses = "contents lg:!hidden";

/** `main` inside that scroller — the page inset, no scroll of its own. */
export const appShellMainInScrollerClasses = "px-[var(--grid-margin)] py-6 focus-visible:outline-none";

/** `insetBelowLg={false}`: below `lg` the canvas drops its 8px inset and gap, so the page meets the edges. */
export const appShellCanvasFlushBelowLgClasses = "max-lg:gap-0 max-lg:p-0";

/** `insetBelowLg={false}`: below `lg` the page is a flat surface — no radius, no shadow. */
export const appShellSurfaceFlushBelowLgClasses = "max-lg:rounded-none max-lg:shadow-none";
