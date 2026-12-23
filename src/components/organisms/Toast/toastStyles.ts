import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";

export const toastPositions = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;

export type ToastPosition = (typeof toastPositions)[number];

const toastViewportBaseClasses =
  "pointer-events-none fixed w-[min(24rem,calc(100vw-2rem))]";

export const toastShapes = ["card", "pill"] as const;

/** `card` (default): 24rem wide. `pill`: as wide as its words, 48px high, fully round. */
export type ToastShape = (typeof toastShapes)[number];

export const toastActionPlacements = ["beside", "below"] as const;

/** `beside` (default): at the end of the row. `below`: under the words, in line with them. */
export type ToastActionPlacement = (typeof toastActionPlacements)[number];

export const toastLayouts = ["stack", "list"] as const;

/** `stack` (default): the newest over the older ones. `list`: one above the other, each in full. */
export type ToastLayout = (typeof toastLayouts)[number];

/** `Toaster` with `above`: the place is set in script (`useToastPlace`), 16px from each side at least. */
export const toastAnchoredViewportClasses =
  "pointer-events-none fixed left-0 top-0 z-[70] w-max max-w-[calc(100vw-2rem)]";

/** Each toast there has its own width, so a card that leaves doesn't move the pill that comes back. */
export const toastAnchoredItemClasses: Record<ToastShape, string> = {
  card: "w-[min(24rem,calc(100vw-2rem))] justify-self-center self-end",
  pill: "self-end",
};

/** The list inside the region: one grid cell that every toast stacks in, never wider than the screen, so a long message wraps. */
export const toastListClasses = "grid w-full grid-cols-1";

/** `layout="list"`: one under the other, 12px apart, in the order they are read and tabbed. */
export const toastFlowListClasses = "relative grid w-full grid-cols-1 gap-3 *:!row-auto";

/** In a list: a message that waits for room is laid out unseen beside the list, so its height is known. */
export const toastListWaitingClasses = "invisible !absolute top-0";

/** Only a message taller than the window scrolls inside itself; `useToastListFit` sets the height. */
export const toastListItemClasses = "overflow-y-auto overscroll-contain";

export const toastViewportPositionClasses: Record<ToastPosition, string> = {
  "top-left": cn(
    toastViewportBaseClasses,
    "left-4 top-[max(1rem,env(safe-area-inset-top))] pb-6",
  ),
  "top-center": cn(
    toastViewportBaseClasses,
    "left-1/2 top-[max(1rem,env(safe-area-inset-top))] -translate-x-1/2 pb-6",
  ),
  "top-right": cn(
    toastViewportBaseClasses,
    "right-4 top-[max(1rem,env(safe-area-inset-top))] pb-6",
  ),
  "bottom-left": cn(
    toastViewportBaseClasses,
    "bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 pt-6",
  ),
  "bottom-center": cn(
    toastViewportBaseClasses,
    "bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 pt-6",
  ),
  "bottom-right": cn(
    toastViewportBaseClasses,
    "bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 pt-6",
  ),
};

export const toastItemClasses =
  "col-start-1 row-start-1 min-w-0 rounded-[var(--radius-card-shell)] border border-border bg-popover p-3 shadow-lg";

/** Over the page, or over an open dialog and its dimmed page (`z-[100]`). */
export const toastPageLayerClasses = "z-[70]";
export const toastModalLayerClasses = "z-[110]";

/** A card at an edge of the window fills the 24rem viewport. */
export const toastCornerCardClasses = "w-full";

/** With very large text the buttons go under the words, as in the pill. */
export const toastItemContentRowClasses =
  "flex min-w-0 flex-wrap items-start gap-3";

const toastStatusClasses = "mt-0.5 shrink-0";

/**
 * The 22px status mark. In a card with a title alone it is centred on the title's line: beside 28px buttons,
 * without buttons (a 24px row), or with the action below (the title's own 20px).
 */
export function toastStatusPlaceClasses(titleOnly: boolean, row: "buttons" | "plain" | "below"): string {
  if (!titleOnly) return toastStatusClasses;
  if (row === "buttons") return "mt-[0.1875rem] shrink-0";
  return row === "plain" ? "my-[0.0625rem] shrink-0" : "-my-[0.0625rem] shrink-0";
}

/** The spinner takes the mark's height, so it is centred the same way. */
export const toastSpinnerTitleOnlyClasses = "h-[1.375rem] items-center";

/** At least about 8 letters a line. On the row's basis of 0, so the buttons wrap only when that does not fit. */
export const toastContentClasses = "min-w-[8ch] flex-1 break-words";

/** A title alone is centred on the status mark and the buttons. */
export const toastContentTitleOnlyClasses = "self-center";

export const toastTitleClasses = `${typographyClass("ui-label")} text-fg`;

export const toastDescriptionClasses =
  `${typographyClass("caption")} mt-0.5 text-muted`;

export const toastActionsClasses =
  "ms-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-1 self-center";

/**
 * The card's 28px dismiss button takes taps on 44 by 44px. Beside an action the layer stops where the action
 * ends (4px) and reaches the card's edge on the other sides (12px), so nothing moves and nothing overlaps.
 */
const toastCardTapLayerClasses =
  "relative pointer-coarse:after:absolute pointer-coarse:after:content-['']";
export const toastCardDismissClasses =
  `${toastCardTapLayerClasses} pointer-coarse:after:-start-1 pointer-coarse:after:-end-3 pointer-coarse:after:-top-1 pointer-coarse:after:-bottom-3`;

/** `actionPlacement="below"`: the row is measured, not the window, as very large text narrows it too. */
export const toastBelowRowClasses = "@container";

/**
 * Status, words and dismiss button on one line, the action 12px under the words. Under 9rem the words would
 * have less than about 8 letters a line, so with a status mark they go under it, over the whole width.
 */
export function toastBelowGridClasses(hasStatus: boolean): string {
  return cn(
    "grid items-start gap-x-3",
    hasStatus ? "grid-cols-[auto_minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto]",
  );
}

export function toastBelowWordsClasses(hasStatus: boolean): string {
  return cn(
    "min-w-0 break-words",
    hasStatus && "@max-[9rem]:col-span-full @max-[9rem]:row-start-2 @max-[9rem]:mt-2",
  );
}

/** Centred on the title's first line (20px), with 8px around it: 44 by 44px, clear of the action. */
export const toastBelowDismissClasses =
  `${toastCardTapLayerClasses} -my-1 col-start-[-2] row-start-1 pointer-coarse:after:-inset-2`;

/** 36px high, 44px on a touch screen. */
export function toastBelowActionClasses(hasStatus: boolean): string {
  return cn(
    "mt-3 max-w-full justify-self-start pointer-coarse:min-h-11 pointer-coarse:px-5",
    hasStatus ? "col-start-2 -col-end-1 @max-[9rem]:col-start-1" : "col-span-full",
  );
}

/**
 * The pill: 48px (36px buttons with 6px around them, the edge included), a corner no theme changes, and round
 * buttons to match it. Long words wrap inside the 24px corners.
 */
export const toastPillItemClasses =
  "col-start-1 row-start-1 min-h-12 w-max min-w-0 max-w-full rounded-[24px] border border-border bg-surface p-[5px] text-fg shadow-floating [--radius-control:9999px]";

/** A pill in a corner of the window keeps to that corner of the 24rem viewport. */
export function toastPillJustifyClasses(position: ToastPosition | null): string {
  if (position?.endsWith("left")) return "justify-self-start";
  if (position?.endsWith("right")) return "justify-self-end";
  return "justify-self-center";
}

/** With very large text the buttons go under the words, so a word is never squeezed to a letter a line. */
export const toastPillRowClasses = "flex min-h-9 min-w-0 flex-wrap items-center justify-end gap-1";

/** Words: 20px in from the edge, 16px when a glyph leads; 16px before the first button. */
export function toastPillWordsClasses(hasGlyph: boolean, hasButtons: boolean): string {
  return cn(
    "flex min-w-0 grow basis-[min-content] items-center gap-2",
    hasGlyph ? "ps-2.5" : "ps-3.5",
    hasButtons ? "pe-3" : "pe-3.5",
  );
}

export const toastPillTextClasses = "flex flex-wrap items-baseline gap-x-2 break-words *:min-w-0";

/** More than a word or two: under about 8 letters a line beside the buttons, the buttons go under them. */
export const toastPillLongTextClasses = "min-w-[8ch]";

export const toastPillDescriptionClasses = `${typographyClass("caption")} text-muted`;

/** The buttons keep together when they go under the words. */
export const toastPillButtonsClasses = "inline-flex min-w-0 flex-wrap items-center justify-end gap-1";

/**
 * Under the words (very large text, a narrow window), the buttons end as far in from the pill's edge as the words
 * start from the other: 10px with a glyph, 14px without (`toastPillWordsClasses`), not the 5px of a one-line pill.
 */
export function toastPillButtonsUnderClasses(hasGlyph: boolean): string {
  return hasGlyph ? "pe-2.5" : "pe-3.5";
}

/** 44px-tall tap area on a touch screen; the dismiss circle's own layer meets this one without overlap. */
export const toastPillActionClasses =
  "relative shrink-0 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1 pointer-coarse:after:content-['']";

export const toastPillGlyphClasses: Record<"success" | "info" | "warning" | "error" | "loading", string> = {
  success: "inline-flex text-success",
  info: "inline-flex text-info",
  warning: "inline-flex text-warning",
  error: "inline-flex text-error",
  loading: "inline-flex text-muted",
};

/** Seconds: the pill and the toast above an element come in over 200ms and leave, or change words, over 150ms. */
export const toastEnterSeconds = 0.2;
export const toastFadeSeconds = 0.15;
