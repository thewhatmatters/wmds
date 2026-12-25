import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";
import { cardLayoutSectionInsetXClasses, cardTitleClasses } from "../../molecules/Card/cardStyles";

export const dialogSizes = ["sm", "md", "lg", "xl", "full"] as const;

export type DialogSize = (typeof dialogSizes)[number];

/** Full-viewport stack — backdrop + centered panel. */
/**
 * The overlay. `transition-property: none`: its padding places the card (above a phone keyboard), and the card
 * must be at its new place when menus measure it. With no transition of its own the overlay would still get one
 * under reduced motion, where the page's CSS gives every element a 0.01ms transition of every property.
 */
export const dialogOverlayRootClasses = "fixed inset-0 z-[100] flex items-center justify-center p-4 transition-none";

/**
 * A phone keyboard is open: the card sits at the top of the visible area (the overlay's inline
 * `padding-top`) instead of centred in a window the keyboard half covers. **DialogPortal** sets it.
 */
export const dialogOverlayRootKeyboardClasses = "items-start";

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
  // A wide picker or editor, 65rem (1040px); the whole screen on phones (it takes `fullOnMobile`'s layout).
  xl: "w-full max-w-[65rem]",
  // The window less the overlay's margin, up to 90rem × 60rem; the whole screen below 640px.
  full: "h-full max-h-[60rem] w-full max-w-[90rem] max-sm:max-h-none max-sm:rounded-none",
};

export const alertDialogPlacements = ["center", "sheet-on-mobile"] as const;

/** **AlertDialog** `placement`: centred everywhere, or a bottom sheet below 640px and centred from 640px. */
export type AlertDialogPlacement = (typeof alertDialogPlacements)[number];

/** `sheet-on-mobile`: below 640px the overlay drops its margin and holds the panel on the bottom edge. */
export const dialogOverlayRootSheetOnMobileClasses = "max-sm:items-end max-sm:p-0";

/**
 * `sheet-on-mobile`: below 640px the panel runs edge to edge, square at the bottom, and keeps its footer
 * above the home indicator. From 640px it is the centred panel.
 */
export const dialogPanelSheetOnMobileClasses =
  "max-sm:max-w-none max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)] max-sm:max-h-[85dvh]";

/** `size="full"` — no margin around the panel below 640px, a wider one from 640px up. */
export const dialogOverlayRootFullClasses = "p-6 max-sm:p-0";

/** `size="full"` — the panel's box fills the overlay, so the Card inside can take its height. */
export const dialogPanelBoxFullClasses = "h-full items-center";

/** `phone="full"` — below 640px the overlay drops its margin so the panel can fill the window. */
export const dialogOverlayRootFullOnMobileClasses = "max-sm:p-0";

/** `phone="full"` — below 640px the panel's box fills the overlay, so the Card inside can take its height. */
export const dialogPanelBoxFullOnMobileClasses = "max-sm:h-full max-sm:items-stretch";

/**
 * `phone="full"` — below 640px the panel is the whole window: no width or height cap, square corners, and
 * the side insets clear a landscape notch. From 640px it is the centred panel of its `size`.
 */
export const dialogPanelFullOnMobileClasses =
  "max-sm:h-full max-sm:max-h-none max-sm:max-w-none max-sm:rounded-none max-sm:pl-[env(safe-area-inset-left)] max-sm:pr-[env(safe-area-inset-right)]";

/** `fullOnMobile` — the header clears the status bar / notch. */
export const dialogHeaderInsetTopFullOnMobileClasses = "max-md:pt-[calc(0.5rem+env(safe-area-inset-top))]";

/** `fullOnMobile` — the footer clears the home indicator. */
export const dialogFooterInsetBottomFullOnMobileClasses = "max-md:pb-[calc(0.5rem+env(safe-area-inset-bottom))]";

/** `fullOnMobile` with no footer — the body is the last row and clears the home indicator. */
export const dialogBodyLastInsetBottomFullOnMobileClasses = "max-md:pb-[calc(22px+env(safe-area-inset-bottom))]";

export const dialogHeaderLayouts = ["stack", "bar"] as const;

/** **Dialog.Content** `headerLayout`: the padded title stack (default), or a toolbar bar. */
export type DialogHeaderLayout = (typeof dialogHeaderLayouts)[number];

/**
 * `headerLayout="bar"` — a toolbar across the top of the panel: 56px below `md`, 64px from `md`, a hairline
 * under it, `headerStart` · title · `headerEnd` centred on one line. It runs to the panel's edges (the
 * shell's `px-2` and 2px top are taken back) with 16px inside at each end.
 */
export const dialogHeaderBarClasses = cn(
  "-mx-2 -mt-[2px] box-content flex h-14 shrink-0 items-center gap-2 border-b border-border px-4 md:h-16",
);

/** The bar's title — one line, truncated, the **Card** subheading scale. */
export const dialogHeaderBarTitleClasses = cn(cardTitleClasses, "min-w-0 flex-1 truncate");

/** A slot at either end of the bar — controls keep their size. */
export const dialogHeaderBarSlotClasses = "flex shrink-0 items-center gap-1";

/** `fullOnMobile` + bar — the bar clears the status bar / notch (box-content keeps the 56px row). */
export const dialogHeaderBarFullOnMobileClasses = "max-md:pt-[env(safe-area-inset-top)]";

/** Dialog body copy — typography only; horizontal inset comes from section stack / header. */
export const dialogBodyCopyClasses = cn(typographyClass("body"), "text-fg");

/** Muted copy in the dialog body slot — shared by **Dialog** and **AlertDialog**. */
export const dialogBodyMutedClasses = cn(dialogBodyCopyClasses, "text-muted");

/** AlertDialog title — the Dialog title's size: `type-heading-3` (17px, semibold). */
export const alertDialogTitleClasses = "type-heading-3 text-fg [overflow-wrap:break-word]";

/**
 * AlertDialog `showClose`: the 44px close on the title's line without growing it (10px over and under a 24px line),
 * its glyph 26px from the panel's end edge as on **Dialog**.
 */
export const alertDialogCloseClasses = "-my-2.5 -me-3";

/** On a phone at large text a status button is sized by its resting label: the hidden copies of the others have no width, and a status is laid out in the whole button. */
const dialogStatusNoWidthClasses =
  "max-sm:@max-[14rem]:[&_[data-button-status-copy]:not([data-button-status-copy=idle])]:w-0 max-sm:@max-[14rem]:[&_[data-button-status-face]]:w-full max-sm:@max-[14rem]:[&_button[data-status]]:h-auto max-sm:@max-[14rem]:[&_[data-button-status-copy=idle]]:whitespace-normal max-sm:@max-[14rem]:[&_[data-button-status-live=idle]_span]:whitespace-normal";

/** AlertDialog footer below 640px: Cancel and confirm share the row equally. */
export const alertDialogFooterPhoneClasses = "max-sm:*:flex-1";

/**
 * When the two buttons don't fit side by side (200% text, a long label) they wrap: the confirm goes onto a
 * line of its own and each button fills its line, never past the panel. On a phone at large text the resting labels
 * alone decide it: a status label counts for no width, as in {@link dialogFrameFooterActionsClasses}.
 */
export const alertDialogFooterWrapClasses = `@container flex-wrap *:max-w-full ${dialogStatusNoWidthClasses}`;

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
/**
 * `--dialog-visible-max` is the room above a phone keyboard (**DialogPortal**); unset, it adds no cap. No transition
 * (see {@link dialogOverlayRootClasses}): the card's new height must be on the page when menus measure it.
 */
export const overlayPanelMaxHeightClasses = "max-h-[min(85dvh,calc(100dvh-2rem),var(--dialog-visible-max,100dvh))] transition-none";

export const overlayPanelHeaderClasses = "shrink-0";

/** Full-width section hairline — sibling of inset header/footer rows (**Sheet** / **Panel**). */
export const overlayPanelHairlineClasses = "m-0 w-full shrink-0 border-0 border-border p-0";

export const overlayPanelHeaderHairlineClasses = cn(overlayPanelHairlineClasses, "border-b");

/**
 * `headerRule="scrolled"` — the header's hairline keeps its 1px, so nothing moves when it shows: transparent at
 * rest, `border-emphasized` (a step stronger than the rows' own lines) while content is scrolled under the header.
 */
const overlayPanelHeaderScrollRuleClasses = "m-0 w-full shrink-0 border-0 border-b p-0";

export const overlayPanelHeaderScrollRuledClasses = cn(overlayPanelHeaderScrollRuleClasses, "border-border-emphasized");

/** No scroll line now, its 1px kept. Forced colours draw a transparent border, so there it is the panel's own colour. */
const overlayUnruledClasses = "border-transparent forced-colors:border-[Canvas]";

export const overlayPanelHeaderScrollUnruledClasses = cn(overlayPanelHeaderScrollRuleClasses, overlayUnruledClasses);

/**
 * `headerRule="scrolled"` over a scrolling body — the content's own first line sits 12px under the header's text, or
 * under the close button's 44px tap area (4px past its 36px circle) when that ends lower: 11px here plus the
 * hairline's 1px. The negative margin takes back the stack's `gap-3`, so content meets the hairline as it scrolls.
 */
export const overlayPanelHeaderScrollInnerClasses = "pb-[11px]";
export const overlayPanelHeaderScrollInnerWithControlsClasses = "min-h-[calc(2.5rem+11px)]";
export const overlayPanelHeaderScrollShellClasses = "-mb-3";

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

/** On what scrolls: a control that takes focus rests 4px in from the edge, so its ring is whole. Nothing moves at rest. */
const overlayFocusRoomClasses = "scroll-py-[4px]";

export const overlayPanelBodyScrollClasses = cn(
  dialogBodyCopyClasses,
  cardLayoutSectionInsetXClasses,
  "min-h-0 flex-1 overflow-y-auto overscroll-contain transition-none",
  overlayFocusRoomClasses,
  // An inset ring, so the panel's edge doesn't clip it.
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
);

export const overlayPanelFooterClasses = cn(dialogFooterClasses, "shrink-0");

/* ── The whole panel scrolls: header and footer leave the body too little room (`useOverlayScroll`) ── */


/** **Sheet**'s body in that column: as tall as its content. */
export const overlayPanelBodyFlowClasses = cn(
  dialogBodyCopyClasses,
  cardLayoutSectionInsetXClasses,
  "shrink-0 transition-none",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
);

/**
 * With the strip the panel is positioned (it places the close), so absolute content low in what scrolls (visually
 * hidden text) would count for the panel: it hides its overflow but could still be scrolled, by `scrollIntoView`. Each
 * part holds its own. Not the scroller, which would take the close with it; in the header only the title's column.
 */
export const overlayPartsHoldClasses =
  "[&>:is([data-dialog-body],[data-alert-dialog-body],[data-sheet-body],footer)]:relative";

/** Header, body and footer scroll as one. */
const overlayScrollsAsOneClasses = cn("overflow-y-auto overscroll-contain", overlayFocusRoomClasses, overlayPartsHoldClasses);

/** **Sheet**'s column when it scrolls as one. */
export const overlayPanelStackScrollClasses = overlayScrollsAsOneClasses;

/**
 * **Dialog** / **AlertDialog** hold header, body and footer in one box inside the Card, a column in every mode; it
 * scrolls when the panel scrolls as one. Never `contents` in the other modes: a change of `display` makes everything
 * inside anew, and WebKit then puts a list a person scrolled back to its top. It is not positioned, so the close is
 * placed in the Card and stays while the rest scrolls.
 */
export const dialogScrollerClasses = "flex min-h-0 flex-1 flex-col gap-[inherit]";
export const dialogScrollerPanelClasses = cn(
  dialogScrollerClasses,
  overlayScrollsAsOneClasses,
);

/**
 * **AlertDialog**: the Card has 16px under the footer. While the panel scrolls as one that room is at the end of what
 * scrolls, so text runs to the panel's bottom edge, as in **Dialog**. The Card keeps its own, which `useOverlayScroll`
 * reads.
 */
export const alertDialogScrollerPanelClasses =
  "-mb-[var(--card-inset-block,1rem)] pb-[var(--card-inset-block,1rem)]";
/** …and as a bottom sheet below 640px, where the room under the footer is the home indicator's. */
export const alertDialogScrollerPanelSheetOnMobileClasses =
  "max-sm:-mb-[env(safe-area-inset-bottom)] max-sm:pb-[env(safe-area-inset-bottom)]";

/* ── The close's strip: while the whole panel scrolls, or when a word of the title would break beside the close ── */

/**
 * The strip holds the close and nothing else. It is the panel's own top padding, so it is the panel's surface in every
 * theme and what scrolls ends at its edge: text, a focused field or a notice never gets under the close. The close plus
 * 8px over and under it, in px, so large text does not make it taller; that leaves the focus ring its room. The button
 * is 44px (36px in a **Sheet**) there at any text size, and its glyph grows with the text, up to 32px.
 *
 * All of it hangs on `data-close-strip` on the panel (`group/overlay`), so `useOverlayScroll` can read the layout without
 * it. No transition on what it moves (see {@link dialogOverlayRootClasses}): a reading must not find the layout half way.
 * Only the close is placed in the panel, so its place in the page, its name and its focus stay the same.
 */
export const overlayCloseStripClasses = "group/overlay transition-none data-[close-strip]:relative";
/** **Dialog** / **AlertDialog**: the 44px close. */
export const dialogCloseStripClasses = cn(overlayCloseStripClasses, "data-[close-strip]:!pt-[60px]");
/** **Dialog** `phone="full"`: under the status bar / notch below 640px. */
export const dialogCloseStripFullOnMobileClasses = "max-sm:data-[close-strip]:!pt-[calc(60px+env(safe-area-inset-top))]";
/** **Sheet**: the 36px close, whose 44px tap area ends 4px inside the strip. */
export const sheetCloseStripClasses = cn(overlayCloseStripClasses, "data-[close-strip]:!pt-[52px]");

/** The close in the strip: 8px from the panel's top; each overlay adds its own side. */
const overlayCloseInStripClasses = cn(
  "group-data-[close-strip]/overlay:!absolute group-data-[close-strip]/overlay:!m-0 group-data-[close-strip]/overlay:top-[8px]",
  "group-data-[close-strip]/overlay:[&_svg]:max-h-[32px] group-data-[close-strip]/overlay:[&_svg]:max-w-[32px]",
);
const dialogCloseInStripSizeClasses = "group-data-[close-strip]/overlay:!size-[44px]";

/** **Sheet**: 16px from the end, clear of the round corner. */
export const sheetCloseInStripClasses = cn(
  overlayCloseInStripClasses,
  "group-data-[close-strip]/overlay:end-4 group-data-[close-strip]/overlay:!size-[36px]",
);

/** **AlertDialog**: 12px less than the side in (see {@link alertDialogPanelInsetXClasses}), where it is beside the title. */
export const alertDialogCloseInStripClasses = cn(
  overlayCloseInStripClasses,
  dialogCloseInStripSizeClasses,
  "group-data-[close-strip]/overlay:end-[calc(0.25rem+clamp(0px,100vw-14rem,0.5rem))]",
);

/** **Dialog**: 12px from the end, 6px below 640px, where it is beside the title. */
export const dialogFrameCloseInStripClasses = cn(
  overlayCloseInStripClasses,
  dialogCloseInStripSizeClasses,
  "group-data-[close-strip]/overlay:right-3 rtl:group-data-[close-strip]/overlay:left-6 rtl:group-data-[close-strip]/overlay:right-auto",
  "max-sm:group-data-[close-strip]/overlay:right-1.5 max-sm:rtl:group-data-[close-strip]/overlay:left-4 max-sm:rtl:group-data-[close-strip]/overlay:right-auto",
);
export const dialogFrameCloseInStripFullOnMobileClasses =
  "max-sm:group-data-[close-strip]/overlay:top-[calc(8px+env(safe-area-inset-top))]";

/** The header under the strip: the strip is the room over the title. */
export const overlayHeaderUnderStripClasses = "transition-none group-data-[close-strip]/overlay:!pt-0";
/** …and with nothing but the close at its end, no gap for it. */
export const overlayHeaderUnderStripNoGapClasses = "group-data-[close-strip]/overlay:!gap-0";
/** A title too long for the full width breaks. */
export const overlayTitleUnderStripClasses = "transition-none group-data-[close-strip]/overlay:[overflow-wrap:break-word]";
/** **Dialog**: the header's side is narrower at the end, for the close; the title keeps the same room on both sides. */
export const dialogFrameHeaderUnderStripClasses = cn(overlayHeaderUnderStripClasses, "group-data-[close-strip]/overlay:!min-h-0");
export const dialogFrameHeaderTextUnderStripClasses =
  "transition-none group-data-[close-strip]/overlay:pe-3 max-sm:group-data-[close-strip]/overlay:pe-2.5";
/** **Dialog** with no title: under the strip the header has nothing to hold. */
export const dialogFrameHeaderEmptyUnderStripClasses = "group-data-[close-strip]/overlay:!border-0 group-data-[close-strip]/overlay:!pb-0";

/** Borderless **Dialog** / **AlertDialog** shell — 16px section rhythm (roomier than **Sheet** chrome). */
export const dialogPanelShellClasses = "gap-4";

/**
 * **Dialog**, **AlertDialog**, **Sheet** and **Panel** in forced colours, which take the scrim's tone and the shadow: a 1px line
 * inside the panel's edge, so its size stays. Also while the panel itself has the focus (`outline-none` otherwise).
 */
export const overlayPanelForcedEdgeClasses =
  "forced-colors:outline-1 forced-colors:outline-solid! forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]";

/** Dialog body scroll — horizontal inset + light vertical pad for copy blocks. */
export const overlayPanelDialogBodyScrollClasses = cn(
  overlayPanelBodyScrollClasses,
  "py-1",
);

/** The same body while the whole panel scrolls. */
export const overlayPanelDialogBodyFlowClasses = cn(overlayPanelBodyFlowClasses, "py-1");

/**
 * Dialog / AlertDialog edge inset — 24px on every side, phones included.
 * The Card shell gives 16px at the sides (header, body, footer `px-4`) and 16px top / bottom;
 * `px-2` on the shell plus {@link dialogHeaderInsetTopClasses} / {@link dialogFooterInsetBottomClasses}
 * add the remaining 8px, so a pill action clears the 16px shell radius. **Sheet** / **Panel** keep 16px.
 */
export const dialogPanelInsetXClasses = "px-2";

/**
 * **AlertDialog**: that 8px goes when the window is under 14rem wide in the reader's text size (a phone at 150% text and
 * up), so the sides are the 16px **Dialog** has on a phone and a long word ("Instagram") keeps its line.
 */
export const alertDialogPanelInsetXClasses = "px-[clamp(0px,100vw-14rem,0.5rem)]";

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

/**
 * **AlertDialog**: the line of {@link dialogFrameFooterRuledClasses}, while the body has content below it. It is where the
 * body ends, over the 1rem gap ({@link dialogPanelShellClasses}), and runs to the panel's edges, past
 * {@link alertDialogPanelInsetXClasses}. Drawn over the gap, not as a border, so nothing moves when it shows.
 */
export const alertDialogFooterRuledClasses =
  "relative before:pointer-events-none before:absolute before:-top-4 before:inset-x-[calc(-1*clamp(0px,100vw-14rem,0.5rem))] before:border-t before:border-border-emphasized";

/**
 * **AlertDialog**: the line of {@link dialogFrameHeaderRuledClasses}, while content has scrolled under the header. It is
 * where the body begins, over the same gap, as {@link alertDialogFooterRuledClasses}. It has no `top` or `bottom` and rests
 * on the header's end: with the strip the header can't be positioned (the close is placed in the panel), and the line takes
 * its width from the panel itself.
 */
export const alertDialogHeaderRuledClasses = cn(
  "not-group-data-[close-strip]/overlay:relative after:pointer-events-none after:absolute after:-mb-4 after:self-end after:border-b after:border-border-emphasized",
  "after:inset-x-[calc(-1*clamp(0px,100vw-14rem,0.5rem))] group-data-[close-strip]/overlay:after:inset-x-0",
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

/* ── Dialog frame (wmds#225): header (title + close), body (the only part that scrolls), footer ── */

export const dialogPhoneModes = ["full", "card"] as const;

/**
 * **Dialog.Content** `phone`: below 640px the panel is the whole window (`full`) or a card with a 16px
 * margin (`card`). Default `card` for `sm` / `md`, `full` for `lg` / `xl` / `full`.
 */
export type DialogPhoneMode = (typeof dialogPhoneModes)[number];

/** The panel: the Card's surface, radius and shadow; the header, body and footer own all the room. */
export const dialogFramePanelClasses = "flex min-h-0 flex-col overflow-hidden";

/**
 * Header — title at the start, the close at the end. 56px tall below 640px (16px in at the start, 6px at
 * the end so the 44px close sits 6px in) and 64px from 640px (24px / 12px): the room over and under one 24px
 * line. A title that wraps makes it taller; the close stays on the first line. The bottom hairline is
 * transparent until the body has scrolled content under it.
 */
export const dialogFrameHeaderClasses =
  "flex shrink-0 items-center gap-2 border-b min-h-16 pl-6 pr-3 max-sm:min-h-14 max-sm:pl-4 max-sm:pr-1.5";

/** 64px (56px below 640px) less the line and the hairline, half over the title and half under it. */
export const dialogFrameHeaderPadYClasses = "py-[calc((2.5rem-1px)/2)] max-sm:py-[calc((2rem-1px)/2)]";

/** The close (44px) on the title's first line, without growing it. */
export const dialogFrameCloseClasses = "-my-2.5 self-start";

/** The hairline under the header: `border-emphasized` while the body has scrolled content under it, else transparent. */
export const dialogFrameHeaderRuledClasses = "border-border-emphasized";

export const dialogFrameHeaderUnruledClasses = overlayUnruledClasses;

/** `phone="full"`, in place of {@link dialogFrameHeaderPadYClasses}: below 640px the 56px row clears the status bar / notch. */
export const dialogFrameHeaderPadYFullOnMobileClasses =
  "py-[calc((2.5rem-1px)/2)] max-sm:pt-[calc((2rem-1px)/2+env(safe-area-inset-top))] max-sm:pb-[calc((2rem-1px)/2)]";

/** The title's column. */
export const dialogFrameHeaderTextClasses = "flex min-w-0 flex-1 flex-col";

/** Title — `type-heading-3` (17px, semibold); it wraps, and a word longer than the line breaks. */
export const dialogFrameTitleClasses = "type-heading-3 min-w-0 text-fg [overflow-wrap:anywhere]";

/** `initialFocus="dialog"`: the title (or panel) takes focus to start from, not to act on — no ring. */
export const dialogFocusTargetClasses = "outline-none focus:outline-none";

/** `description` — the first paragraph of the body, under the header: 14px (`type-body`), muted, at every width. */
export const dialogFrameDescriptionClasses = cn(typographyClass("body"), "text-muted");

/** Deprecated `headerStart` / `headerEnd` content keeps its own size, and the header its height. */
export const dialogFrameHeaderSlotClasses = "-my-2.5 flex shrink-0 items-center gap-1 transition-none group-data-[close-strip]/overlay:my-0";

/**
 * Body — the only part that scrolls: 16px padding below 640px, 24px from 640px; `Dialog.Body` sets a 20px
 * gap between fields. Focusable while it overflows (an inset ring, so the panel's edge doesn't clip it).
 */
export const dialogFrameBodyClasses = cn(
  dialogBodyCopyClasses,
  // No transition: `useOverlayScroll` lays it out at its full height to read it.
  "p-6 max-sm:p-4 transition-none",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
);

/** The body scrolls between the header and the footer, or is as tall as its content while the whole panel scrolls. */
export const dialogBodyScrollsClasses = cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", overlayFocusRoomClasses);
export const dialogBodyFlowsClasses = "shrink-0";

/**
 * Under the header the body starts 6px down, at every width: the header already leaves 20px under the title (16px
 * below 640px), so the first line sits 26px (22px) under it. With no header the body keeps its full padding.
 */
export const dialogFrameBodyUnderHeaderClasses = "pt-1.5 max-sm:pt-1.5";

/** `Dialog.Body` — fields 20px apart. */
export const dialogFrameBodyStackClasses = "flex flex-col gap-5";

/** `phone="full"` with no footer — the body is the last row and clears the home indicator. */
export const dialogFrameBodyLastFullOnMobileClasses = "max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))]";

/**
 * Footer — pinned under the body, its buttons **Button** `md` (44px) at every width. From 640px: actions at the
 * end, 8px apart, 24px at the sides and bottom, 8px on top. Below 640px: the actions share the width equally,
 * 16px at the sides and bottom, 8px on top. The top hairline is transparent until the body has content
 * below its fold. A container: at large text on a phone the actions stack when a label does not fit (see {@link dialogFrameFooterActionsClasses}).
 */
export const dialogFrameFooterClasses =
  "@container flex shrink-0 items-center gap-2 border-t px-6 pt-2 pb-6 max-sm:px-4";

/** With a `notice`: the notice takes a full-width row of its own, 12px above the buttons. */
export const dialogFrameFooterWithNoticeClasses = "flex-wrap gap-y-3";

/** `notice` — a full-width row at the top of the footer, under the hairline and above the buttons. */
export const dialogFrameFooterNoticeClasses = "w-full min-w-0 basis-full";

/**
 * The hairline above the footer: `border-emphasized` while the body has content below it, else transparent.
 * The scroll rules are a step stronger than the `border` rows inside the body, so the edge reads as an edge.
 */
export const dialogFrameFooterRuledClasses = "border-border-emphasized";

export const dialogFrameFooterUnruledClasses = overlayUnruledClasses;

/** `phone="full"` — 12px on top, and the bottom clears the home indicator. */
/** Phone card footer: 16px under the buttons (8px over them). Exclusive with the full-screen footer. */
export const dialogFrameFooterCardOnMobileClasses = "max-sm:pb-4";
export const dialogFrameFooterFullOnMobileClasses = "max-sm:pt-3 max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))]";

/** `start` — content at the start of the footer (a position, previous / next), before the actions. */
export const dialogFrameFooterStartClasses = "flex min-w-0 items-center gap-2 max-sm:shrink-0";
/** With a `start`: at large text the actions take a row of their own under it. */
export const dialogFrameFooterWithStartClasses = "max-sm:flex-wrap";

/**
 * The actions: Cancel, then the primary. Below 640px each takes an equal share of the row; from 640px they
 * sit at the end. On a phone 6px over and under the words keeps a two-line label at 44px. The phone row is a grid of equal `minmax(0, 1fr)` columns, not `flex-1`: a flex item never shrinks below its own
 * padding, so a padded Button beside the primary's tooltip wrapper (a `span` with none) took 32px more.
 *
 * When the row is under 14rem (a phone at 200% text) the words decide. It is a wrapping flex row there: each action
 * starts at half of the row and is never narrower than its own label with 6px (in the reader's text size) on both
 * sides, so two that fit their halves stay side by side, and when one does not each takes a full row. `fit-content`
 * stops at the row's width: a label longer than that wraps inside its button. The half is 1px short, so rounding
 * never breaks a row that fits.
 *
 * Only the resting labels decide: the hidden copies that size a status button to its longest status ("Saving…") count
 * for no width there, so the row and the button are the same from rest to saving to saved. Its resting label wraps as
 * a plain button's does, so the height is the same too. A status may run 3px into the side padding, so "Not saved" shows
 * in half the row of a card at 320px; the padding and the width stay those of the size.
 */
export const dialogFrameFooterActionsClasses = cn(
  "flex min-w-0 flex-1 items-center justify-end gap-2",
  "max-sm:grid max-sm:grid-flow-col max-sm:auto-cols-[minmax(0,1fr)] max-sm:[&_:is(a,button)]:w-full max-sm:[&_:is(a,button)]:py-1.5",
  "max-sm:[--button-status-overhang:calc(0.1875rem+0.5px)]",
  "max-sm:@max-[14rem]:flex max-sm:@max-[14rem]:basis-full max-sm:@max-[14rem]:flex-wrap max-sm:@max-[14rem]:text-center",
  "max-sm:@max-[14rem]:[&>:not(.sr-only)]:min-w-fit max-sm:@max-[14rem]:[&>:not(.sr-only)]:flex-[1_1_calc(50%-0.25rem-1px)] max-sm:@max-[14rem]:[&_:is(a,button)]:px-1.5",
  dialogStatusNoWidthClasses,
);

/**
 * A dialog opened by a pointer: the first field takes focus without the keyboard ring, until focus
 * moves on. Opened by a key, the ring shows. The attribute is set by the dialog, never by an app.
 */
export const dialogQuietFocusClasses =
  "data-[quiet-focus]:[&_:focus-visible]:!ring-0 data-[quiet-focus]:[&_:focus-visible]:!ring-offset-0 data-[quiet-focus]:[&_:focus-visible]:!outline-none";

/* ── Dialog.Body `media`: the media beside the text from 640px, one column below ── */

/** Under this height (px), from 640px wide, a `phone="full"` dialog with `media` fills the window: a phone on its side. */
export const dialogLowWindowHeight = 560;

/** The least width of the text beside the media, in rem. */
export const dialogColumnsMinTextRem = 16;

/**
 * Which columns the panel has room for. From 640px the text column is never under 16rem in the reader's own text size.
 * The numbers are those of the classes below: 24px at the sides and between (`half`), 16px and 24px (`side`).
 */
export function dialogColumns({ width, windowWidth, windowHeight, rem, phoneFull }: { width: number; windowWidth: number; windowHeight: number; rem: number; phoneFull: boolean }): "half" | "side" | null {
  if (windowWidth < 640) return null;
  const side = phoneFull && windowHeight < dialogLowWindowHeight;
  const text = side ? (width - 2 * rem) * 0.6 - 1.5 * rem : (width - 3 * rem) / 2 - 1.5 * rem;
  if (text < dialogColumnsMinTextRem * rem - 0.5) return null;
  return side ? "side" : "half";
}

/** The overlay, its box and the panel in a low window: `phone="full"` as below 640px. */
export const dialogOverlayRootLowWindowClasses = "[@media(min-width:640px)_and_(max-height:559.98px)]:p-0";
export const dialogPanelBoxLowWindowClasses = "[@media(min-width:640px)_and_(max-height:559.98px)]:h-full [@media(min-width:640px)_and_(max-height:559.98px)]:items-stretch";
export const dialogPanelLowWindowClasses =
  "[@media(min-width:640px)_and_(max-height:559.98px)]:h-full [@media(min-width:640px)_and_(max-height:559.98px)]:max-h-none [@media(min-width:640px)_and_(max-height:559.98px)]:max-w-none [@media(min-width:640px)_and_(max-height:559.98px)]:rounded-none [@media(min-width:640px)_and_(max-height:559.98px)]:pl-[env(safe-area-inset-left)] [@media(min-width:640px)_and_(max-height:559.98px)]:pr-[env(safe-area-inset-right)] [@media(min-width:640px)_and_(max-height:559.98px)]:data-[close-strip]:!pt-[calc(60px+env(safe-area-inset-top))]";
export const dialogHeaderLowWindowClasses =
  "[@media(min-width:640px)_and_(max-height:559.98px)]:min-h-14 [@media(min-width:640px)_and_(max-height:559.98px)]:pl-4 [@media(min-width:640px)_and_(max-height:559.98px)]:pr-1.5 [@media(min-width:640px)_and_(max-height:559.98px)]:pt-[calc((2rem-1px)/2+env(safe-area-inset-top))] [@media(min-width:640px)_and_(max-height:559.98px)]:pb-[calc((2rem-1px)/2)]";
export const dialogCloseLowWindowClasses =
  "[@media(min-width:640px)_and_(max-height:559.98px)]:group-data-[close-strip]/overlay:top-[calc(8px+env(safe-area-inset-top))] [@media(min-width:640px)_and_(max-height:559.98px)]:group-data-[close-strip]/overlay:right-1.5";
export const dialogFooterLowWindowClasses =
  "[@media(min-width:640px)_and_(max-height:559.98px)]:px-4 [@media(min-width:640px)_and_(max-height:559.98px)]:pt-3 [@media(min-width:640px)_and_(max-height:559.98px)]:pb-[calc(1rem+env(safe-area-inset-bottom))]";

/**
 * Two columns over a footer: one height whatever is in it, so moving between items does not move the dialog. As tall as
 * a tall dialog gets, up to the 60rem of `size="full"`, which has its height already.
 */
export const dialogPanelHalfClasses = "data-[columns=half]:h-[min(85dvh,calc(100dvh-2rem),60rem)]";

/**
 * Header, body and footer in one grid in every layout; only its tracks change. A change of `display`, or another
 * parent, would make what is inside anew: a video would stop and a scrolled carousel go back to its start. In two
 * columns the body takes the grid's own tracks (subgrid), so on a phone on its side the footer can sit under the text,
 * in the body's empty cell, while the media runs down beside it.
 */
export const dialogMediaScrollerClasses = cn(
  "grid min-h-0 flex-1 transition-none grid-cols-[minmax(0,1fr)] [&>[data-dialog-header]]:row-start-1 [&>[data-dialog-footer]]:row-start-3",
  "group-data-[columns=half]/overlay:grid-cols-[calc(1.5rem+(100%-3rem)/2)_minmax(0,1fr)] group-data-[columns=half]/overlay:[&>:not([data-dialog-body])]:col-span-2",
  "group-data-[columns=side]/overlay:grid-cols-[calc(1rem+(100%-2rem)*0.4)_minmax(0,1fr)] group-data-[columns=side]/overlay:[&>[data-dialog-header]]:col-span-2 group-data-[columns=side]/overlay:[&>[data-dialog-footer]]:col-start-2 group-data-[columns=side]/overlay:[&>[data-dialog-footer]]:ps-6",
);
/** `max-content`, not `auto`: a part with a `min-height` of 0 (the header under the strip) would be squeezed to its padding. */
export const dialogMediaScrollerRowsClasses = "grid-rows-[max-content_minmax(0,1fr)_max-content]";
export const dialogMediaScrollerPanelClasses = cn("grid-rows-[max-content_max-content_max-content] content-start", overlayScrollsAsOneClasses);

/** One column: the body's own room, the media 20px over the text. Two: no box of its own. */
export const dialogMediaBodyClasses = cn(
  "row-start-2 grid content-start grid-cols-[minmax(0,1fr)] gap-y-5",
  "group-data-[columns]/overlay:[grid-column:1/3] group-data-[columns]/overlay:grid-cols-subgrid group-data-[columns]/overlay:grid-rows-subgrid group-data-[columns]/overlay:content-stretch group-data-[columns]/overlay:gap-0 group-data-[columns]/overlay:!p-0 group-data-[columns]/overlay:!overflow-visible group-data-[columns=side]/overlay:[grid-row:2/4]",
);
export const dialogMediaBodyLowWindowClasses = "[@media(min-width:640px)_and_(max-height:559.98px)]:px-4 [@media(min-width:640px)_and_(max-height:559.98px)]:pb-4";
export const dialogMediaBodyLastLowWindowClasses = "[@media(min-width:640px)_and_(max-height:559.98px)]:pb-[calc(1rem+env(safe-area-inset-bottom))]";

/** The media: its own height in one column; in two its one child fills the column, down to the text's end or the window's. */
export const dialogMediaClasses = cn(
  "grid min-w-0 grid-cols-[minmax(0,1fr)]",
  "group-data-[columns]/overlay:min-h-0 group-data-[columns]/overlay:col-start-1 group-data-[columns]/overlay:row-start-1 group-data-[columns]/overlay:grid-rows-[minmax(0,1fr)] group-data-[columns]/overlay:pt-1.5 group-data-[columns]/overlay:[&>*]:!h-full group-data-[columns]/overlay:[&>*]:!max-h-none group-data-[columns]/overlay:[&>*]:!min-h-0",
  "group-data-[columns=half]/overlay:ps-6 group-data-[columns=half]/overlay:pb-6 group-data-[columns=side]/overlay:[grid-row:1/3] group-data-[columns=side]/overlay:ps-4 group-data-[columns=side]/overlay:pb-[calc(1rem+env(safe-area-inset-bottom))]",
);

/**
 * The text: in two columns the only part that scrolls. It reaches the panel's edge, so a scrollbar sits there and the
 * focus ring keeps clear of the words, and stops level with the media's end.
 */
export const dialogMediaTextClasses = cn(
  "flex min-w-0 flex-col gap-5 transition-none",
  "group-data-[columns]/overlay:min-h-0 group-data-[columns]/overlay:col-start-2 group-data-[columns]/overlay:row-start-1 group-data-[columns]/overlay:overflow-y-auto group-data-[columns]/overlay:overscroll-contain group-data-[columns]/overlay:scroll-py-[4px] group-data-[columns]/overlay:pt-1.5 group-data-[columns]/overlay:pb-1 group-data-[columns]/overlay:ps-6",
  "group-data-[columns=half]/overlay:pe-6 group-data-[columns=half]/overlay:mb-6 group-data-[columns=side]/overlay:pe-4",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
);
/** `side` with no footer: the text ends level with the media. */
export const dialogMediaTextLastClasses = "group-data-[columns=side]/overlay:mb-[calc(1rem+env(safe-area-inset-bottom))]";
