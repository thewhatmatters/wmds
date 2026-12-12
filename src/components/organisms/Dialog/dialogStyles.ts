import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";
import { cardLayoutSectionInsetXClasses, cardTitleClasses } from "../../molecules/Card/cardStyles";

export const dialogSizes = ["sm", "md", "lg", "full"] as const;

export type DialogSize = (typeof dialogSizes)[number];

/** Full-viewport stack — backdrop + centered panel. */
export const dialogOverlayRootClasses = "fixed inset-0 z-[100] flex items-center justify-center p-4";

/** Scrim — `--color-overlay` token. */
export const dialogBackdropClasses = cn(
  "absolute inset-0 bg-overlay",
  "transition-opacity",
  motionTransition("medium"),
);

/** Centered panel width — layout-only on the Card shell. */
export const dialogPanelSizeClasses: Record<DialogSize, string> = {
  sm: "w-full max-w-sm",
  md: "w-full max-w-lg",
  lg: "w-full max-w-2xl",
  // The window less the overlay's margin, up to 90rem × 60rem; the whole screen on phones.
  full: "h-full w-full max-w-[90rem] max-md:rounded-none md:max-h-[60rem]",
};

export const alertDialogPlacements = ["center", "sheet-on-mobile"] as const;

/** **AlertDialog** `placement`: centred everywhere, or a bottom sheet below `md` and centred from `md`. */
export type AlertDialogPlacement = (typeof alertDialogPlacements)[number];

/** `sheet-on-mobile`: below `md` the overlay drops its margin and holds the panel on the bottom edge. */
export const dialogOverlayRootSheetOnMobileClasses = "max-md:items-end max-md:p-0";

/**
 * `sheet-on-mobile`: below `md` the panel runs edge to edge, square at the bottom, and keeps its footer
 * above the home indicator. From `md` it is the centred panel.
 */
export const dialogPanelSheetOnMobileClasses =
  "max-md:max-w-none max-md:rounded-b-none max-md:pb-[env(safe-area-inset-bottom)] max-md:max-h-[85dvh]";

/** `size="full"` — no margin around the panel on phones, a wider one from tablet up. */
export const dialogOverlayRootFullClasses = "max-md:p-0 md:p-6";

/** `size="full"` — the panel's box fills the overlay, so the Card inside can take its height. */
export const dialogPanelBoxFullClasses = "h-full items-center";

/** Dialog body copy — typography only; horizontal inset comes from section stack / header. */
export const dialogBodyCopyClasses = cn(typographyClass("body"), "text-fg");

/** Muted copy in the dialog body slot — shared by **Dialog** and **AlertDialog**. */
export const dialogBodyMutedClasses = cn(dialogBodyCopyClasses, "text-muted");

/** AlertDialog title — **Card** subheading scale; brief confirm, not page section. */
export const alertDialogTitleClasses = cardTitleClasses;

/** @deprecated Prefer {@link dialogBodyCopyClasses} inside {@link overlayPanelBodyScrollClasses}. */
export const dialogBodyClasses = cn(dialogBodyCopyClasses, "px-4");

/** Dialog / AlertDialog footer — full-width row, actions end-aligned. */
export const dialogFooterClasses = cn(
  cardLayoutSectionInsetXClasses,
  "flex w-full items-center justify-end gap-2",
);

/** AlertDialog footer — same alignment as {@link dialogFooterClasses}. */
export const alertDialogFooterClasses = dialogFooterClasses;

/** End-aligned action cluster in footer. */
export const dialogFooterActionsClasses = "flex shrink-0 items-center justify-end gap-2";

/**
 * Overlay chrome — header and footer stay visible; only the body slot scrolls.
 * Flex + overflow hidden (not `position: fixed`) — footer pins to the panel bottom.
 */
export const overlayPanelChromeClasses = "flex min-h-0 flex-col overflow-hidden";

/**
 * Viewport cap for centered **Dialog** / **AlertDialog** panels: 85% of the visible window, and never more than the
 * window less the overlay's 1rem margin on each side. Both ends are viewport units so the cap always resolves: the
 * old `min(85vh, 100%)` took 100% of a box with no set height, which computes to no cap at all, so a tall dialog
 * grew past the window and pushed its footer (Save) off screen. `dvh` follows a phone's collapsing toolbars.
 */
export const overlayPanelMaxHeightClasses = "max-h-[min(85dvh,calc(100dvh-2rem))]";

export const overlayPanelHeaderClasses = "shrink-0";

/** Full-width section hairline — sibling of inset header/footer rows (**Sheet** / **Panel**). */
export const overlayPanelHairlineClasses = "m-0 w-full shrink-0 border-0 border-border p-0";

export const overlayPanelHeaderHairlineClasses = cn(overlayPanelHairlineClasses, "border-b");

export const overlayPanelFooterHairlineClasses = cn(overlayPanelHairlineClasses, "border-t");

/** @deprecated Prefer {@link overlayPanelHeaderHairlineClasses} below padded **Card.Header**. */
export const overlayPanelHeaderDelineatedShellClasses = cn(
  overlayPanelHeaderClasses,
  "border-b border-border",
);

/** Header inner pad when a scroll body or footer follows. */
export const overlayPanelHeaderDelineatedInnerClasses = "pb-3";

/** @deprecated Use {@link overlayPanelHeaderDelineatedShellClasses} + inner pad on **Card.Header**. */
export const overlayPanelHeaderDelineatedClasses = cn(
  overlayPanelHeaderDelineatedShellClasses,
  overlayPanelHeaderDelineatedInnerClasses,
);

/** Title row + optional leading slot — mirrors **Card.Header** `start` cluster. */
export const overlayPanelHeaderStartClusterClasses =
  "flex min-w-0 flex-1 items-start gap-3";

/** Leading icon or **Badge** — 20px Lucide scale. */
export const overlayPanelHeaderStartSlotClasses =
  "flex shrink-0 items-center pt-0.5 text-muted [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:stroke-current";

/** Muted description under the title (in header). */
export const dialogDescriptionClasses = cn(dialogBodyCopyClasses, "pt-1 text-muted");

/** Shared vertical stack — header, body, footer with section gaps. */
export const overlayPanelStackClasses = "flex min-h-0 flex-col gap-3";

export const overlayPanelSectionStackClasses = cn(overlayPanelStackClasses, "h-full");

export const overlayPanelBodyScrollClasses = cn(
  dialogBodyCopyClasses,
  cardLayoutSectionInsetXClasses,
  "min-h-0 flex-1 overflow-y-auto overscroll-contain",
  // Focusable only while it overflows (useOverflowsY): an inset ring, so the panel's edge doesn't clip it.
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
);

export const overlayPanelFooterClasses = cn(dialogFooterClasses, "shrink-0");

/** Borderless **Dialog** / **AlertDialog** shell — 16px section rhythm (roomier than **Sheet** chrome). */
export const dialogPanelShellClasses = "gap-4";

/** Dialog body scroll — horizontal inset + light vertical pad for copy blocks. */
export const overlayPanelDialogBodyScrollClasses = cn(
  overlayPanelBodyScrollClasses,
  "py-1",
);

/**
 * Dialog / AlertDialog edge inset — 24px on every side, phones included.
 * The Card shell gives 16px at the sides (header, body, footer `px-4`) and 16px top / bottom;
 * `px-2` on the shell plus {@link dialogHeaderInsetTopClasses} / {@link dialogFooterInsetBottomClasses}
 * add the remaining 8px, so a pill action clears the 16px shell radius. **Sheet** / **Panel** keep 16px.
 */
export const dialogPanelInsetXClasses = "px-2";

/** Header top — 16px shell pad + 8px = 24px. */
export const dialogHeaderInsetTopClasses = "pt-2";

/** Footer bottom — 16px shell pad + 8px = 24px. */
export const dialogFooterInsetBottomClasses = "pb-2";

/** Body of a **Dialog** with no footer — it is the last row, so it owns the bottom (2px shell + 22px = 24px). */
export const overlayPanelDialogBodyLastScrollClasses = cn(
  overlayPanelBodyScrollClasses,
  "pt-1 pb-[22px]",
);

/** Dialog footer — top inset without hairlines, 24px from the bottom edge. */
export const overlayPanelDialogFooterClasses = cn(
  overlayPanelFooterClasses,
  "pt-2",
  dialogFooterInsetBottomClasses,
);

/** Footer shell when a scroll body precedes the footer. */
export const overlayPanelFooterDelineatedShellClasses = "shrink-0 w-full";

/** Footer inner pad when a scroll body precedes the footer. */
export const overlayPanelFooterDelineatedInnerClasses = cn(
  dialogFooterClasses,
  "pt-3 pb-4",
);

/** @deprecated Use {@link overlayPanelFooterHairlineClasses} + inner row. */
export const overlayPanelFooterDelineatedClasses = cn(
  overlayPanelFooterDelineatedShellClasses,
  "border-t border-border pt-3",
);

/** @deprecated Use delineated shell + inner classes on **Sheet** / **Panel** footers. */
export const overlayPanelFooterShellClasses = cn(
  overlayPanelFooterDelineatedClasses,
  "pb-4",
);

/**
 * **Dialog.Outside** — the slot after the panel: pinned 20px over the bottom of the window (or its safe
 * area), centred, above the scrim. Collapsed while empty.
 */
export const dialogOutsideSlotClasses =
  "pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-[2] flex justify-center px-4 empty:!hidden";

/** With something outside, the overlay keeps the panel clear of the pill. */
export const dialogOverlayRootWithOutsideClasses = "has-[[data-dialog-outside]:not(:empty)]:pb-20";

/**
 * The pill: the page's text colour as its ground and the page colour as its ink, so it reads on the scrim
 * in both themes (white on the 50% scrim alone is under 4.5:1). Links inside (**TextLink**) take that ink
 * through the text roles, and the focus ring follows it.
 */
export const dialogOutsideClasses = cn(
  "pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-4 rounded-[var(--radius-control)] bg-[var(--dialog-outside-ink)] px-5 shadow-soft-sm",
  "[--dialog-outside-ink:var(--color-text-primary)] [--dialog-outside-ground:var(--color-background-body)]",
);

/**
 * The inner layer re-points the text and focus roles at the pill's ink, and gives each direct child (a
 * link or button) a 44px-tall hit area at every width without changing the type size — the pill is
 * those targets' height, so it needs no padding of its own.
 */
export const dialogOutsideInkClasses = cn(
  "type-supporting contents *:inline-flex *:min-h-11 *:items-center",
  "[--color-text-primary:var(--dialog-outside-ground)] [--color-text-secondary:var(--dialog-outside-ground)]",
  "[--color-focus-ring:var(--dialog-outside-ground)]",
);
