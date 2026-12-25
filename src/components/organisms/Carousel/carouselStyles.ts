import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import { focusRingTransitionClasses, motionTransition } from "../../../lib/motion";

export const carouselProgressPlacements = ["center", "start", "full", "none"] as const;

/**
 * Where the scrubber sits under the row: a shorter track at the `center` (default) or the
 * `start`, the `full` row width, or `none`. The shorter tracks are full width on phones.
 */
export type CarouselProgressPlacement = (typeof carouselProgressPlacements)[number];

export const carouselBreakpoints = ["base", "sm", "md", "lg"] as const;

export type CarouselBreakpoint = (typeof carouselBreakpoints)[number];

/** Item width as a percentage of the row, per breakpoint. A breakpoint left out keeps the one below it. */
export type CarouselItemWidth = number | Partial<Record<CarouselBreakpoint, number>>;

/** About one item on phones, two from `sm`, two and a half from `lg` — the next one always shows. */
export const carouselDefaultItemWidth = { base: 80, sm: 55, lg: 40 } as const satisfies CarouselItemWidth;

/** The root is the size container the item widths are a share of. */
export const carouselRootClasses = "@container/carousel flex w-full min-w-0 flex-col";

/**
 * Holds the row and draws its focus ring — the row itself is masked by the edge fade, which would
 * cut a ring off. With `bleed` it reaches past the root to the page edges.
 */
export const carouselFrameClasses = cn(
  "relative rounded-[var(--radius-card-shell)]",
  "ml-[calc(var(--carousel-bleed-left,0px)*-1)] mr-[calc(var(--carousel-bleed-right,0px)*-1)]",
  "has-[>[data-carousel-viewport]:focus-visible]:ring-2 has-[>[data-carousel-viewport]:focus-visible]:ring-focus-ring",
  "has-[>[data-carousel-viewport]:focus-visible]:ring-offset-2 has-[>[data-carousel-viewport]:focus-visible]:ring-offset-body",
  focusRingTransitionClasses,
);

/**
 * The scroller. Its own scrollbar is hidden — the scrubber stands in for it. The block padding
 * (taken back by the margins) leaves room for an item's shadow, which the scroller would clip.
 */
export const carouselViewportClasses = cn(
  "-mt-2 -mb-6 overflow-x-auto overflow-y-hidden overscroll-x-contain pt-2 pb-6 outline-none",
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "scroll-pl-[var(--carousel-bleed-left,0px)] scroll-pr-[var(--carousel-bleed-right,0px)]",
  "data-[overflowing=true]:cursor-grab data-[dragging]:cursor-grabbing",
  // A row you can drag doesn't select text: a press-and-drag would otherwise paint selection over the items.
  "data-[overflowing=true]:select-none",
);

/** Rest on item edges — off while the pointer or an animation is moving the row. */
export const carouselViewportSnapClasses = "snap-x snap-mandatory data-[moving]:snap-none";

export const carouselViewportFadeClasses = "scroll-fade-x";

/**
 * As wide as the items, plus the bleed on either side. It stays put while the track inside it
 * shifts on an overscroll, so the scroll width does not change under the pointer.
 */
export const carouselExtentClasses =
  "w-max min-w-full pl-[var(--carousel-bleed-left,0px)] pr-[var(--carousel-bleed-right,0px)]";

/** Items in a row on the page grid's gutter. Images and links inside are not picked up by a drag. */
export const carouselTrackClasses = cn(
  "flex w-max min-w-full gap-[var(--grid-column-gap,1.5rem)]",
  "[&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]",
);

export const carouselItemClasses = cn(
  "min-w-0 shrink-0 grow-0 snap-start",
  "basis-[calc(var(--carousel-item)*1cqw)] md:basis-[calc(var(--carousel-item-sm)*1cqw)]",
  "md:basis-[calc(var(--carousel-item-md)*1cqw)] lg:basis-[calc(var(--carousel-item-lg)*1cqw)]",
);

/**
 * The scrubber's hit area: 44px tall around a slim track. It keeps its place when every item
 * fits, so the page under it does not move when the row starts to overflow.
 */
export const carouselProgressClasses =
  "group/carousel-progress relative flex h-11 w-full cursor-pointer touch-none select-none items-center data-[overflowing=false]:invisible";

export const carouselProgressPlacementClasses: Record<Exclude<CarouselProgressPlacement, "none">, string> = {
  center: "self-center md:w-60",
  start: "self-start md:w-60",
  full: "",
};

export const carouselProgressTrackClasses = cn(
  "relative h-1 w-full rounded-full bg-neutral forced-track transition-[height]",
  "group-data-[scrubbing]/carousel-progress:h-1.5",
  motionTransition("fast"),
);

/** The filled part: its width is the share of the row in view, its place the row's progress. */
export const carouselProgressThumbClasses = cn(
  "absolute inset-y-0 w-[calc(var(--carousel-thumb,0)*100%)] cursor-grab rounded-full bg-muted forced-mark",
  "start-[calc(var(--carousel-progress,0)*(1_-_var(--carousel-thumb,0))*100%)]",
  "transition-colors group-hover/carousel-progress:bg-fg",
  "group-data-[scrubbing]/carousel-progress:cursor-grabbing group-data-[scrubbing]/carousel-progress:bg-fg",
  motionTransition("fast"),
);

/**
 * On every part under the row. The room for the items' shadow (`carouselViewportClasses`) reaches 24px down over
 * them, and the frame is positioned, so a part that isn't would lose its presses there to the row.
 */
const carouselUnderRowClasses = "relative";

/** The "1 of 6" line under the row. Like the scrubber, it keeps its space when every item fits. */
export const carouselCounterClasses =
  cn(typographyClass("caption"), carouselUnderRowClasses, "mt-2 self-center text-muted tabular-nums data-[overflowing=false]:invisible");

/** The scrubber and the drift's Pause button in one row (`autoplay`), placed like the scrubber alone. */
export const carouselControlsClasses: Record<CarouselProgressPlacement, string> = {
  center: cn(carouselUnderRowClasses, "flex items-center gap-2 self-center"),
  start: cn(carouselUnderRowClasses, "flex items-center gap-2 self-start"),
  full: cn(carouselUnderRowClasses, "flex w-full items-center gap-2"),
  none: cn(carouselUnderRowClasses, "flex items-center self-center"),
};

/**
 * `autoplay.pause: "on-focus"`: the Pause button is out of sight (but in the tab order) until it has keyboard focus.
 * Important: `not-sr-only` makes it static, which would put it under the row's room again (`carouselUnderRowClasses`).
 */
export const carouselDriftControlOnFocusClasses =
  "sr-only has-[:focus-visible]:not-sr-only has-[:focus-visible]:relative! has-[:focus-visible]:self-center";

/** The scrubber's width inside the controls row. */
export const carouselProgressInControlsClasses: Record<Exclude<CarouselProgressPlacement, "none">, string> = {
  // Important: the scrubber's own `w-full` comes later in the sheet and would collapse it in the row.
  center: "!w-48 md:!w-60",
  start: "!w-48 md:!w-60",
  full: "min-w-0 flex-1",
};

/**
 * The follow badge (`cursor`): centred on the pointer, above the row, never in the way of a click. It fades
 * in over the row and shrinks a little while the row is dragged.
 */
/**
 * Holds the follow badge over the row, bleed included. It clips sideways only, so a badge at the
 * page edge is cut off instead of widening the page; above and below the row it stays whole.
 */
export const carouselCursorLayerClasses = "pointer-events-none absolute inset-0 z-10 overflow-x-clip";

export const carouselCursorClasses =
  "pointer-events-none absolute left-0 top-0 z-10 flex size-14 items-center justify-center rounded-full bg-fg text-body opacity-0 shadow-soft-sm transition-[opacity,scale] duration-fast ease-standard data-[shown]:opacity-100 data-[dragging]:scale-90 [&_svg]:size-6";

/**
 * `controls`: one row under the items — the scrubber and the counter in the main column, Previous and Next
 * at the end. In a row under 14rem (a phone at 200% text) the buttons go on a line of their own when the counter and
 * at least 3rem of scrubber don't fit beside them.
 */
export const carouselFooterClasses = cn(
  carouselUnderRowClasses,
  "mt-1 flex w-full min-w-0 items-center gap-3 @max-[14rem]/carousel:flex-wrap",
);

/** The scrubber and the counter side by side, taking the room the buttons leave. */
export const carouselFooterMainClasses = cn(
  "flex min-w-0 flex-1 items-center gap-3",
  "@max-[14rem]/carousel:flex-auto @max-[14rem]/carousel:**:data-carousel-progress:min-w-12",
);

/** Previous and Next. Hidden (keeping their space) while every item fits, like the scrubber. */
export const carouselNavClasses = "ms-auto flex shrink-0 items-center gap-2 data-[overflowing=false]:invisible";

/** The chevrons point the other way in a right-to-left row. */
export const carouselNavGlyphClasses = "rtl:-scale-x-100";

/** In the `controls` row the counter sits beside the scrubber, on its centre line. */
export const carouselCounterInFooterClasses: Record<CarouselProgressPlacement, string> = {
  center: "!mt-0 shrink-0",
  start: "!mt-0 shrink-0",
  full: "!mt-0 shrink-0",
  none: "!mt-0 shrink-0",
};

/**
 * `controls="overlay"`: the root, the frame and the row all take the height of the box the app puts them in (or their
 * content's, when that box has none), so the app sizes and crops the picture.
 */
export const carouselOverlayRootClasses = "@container/carousel h-full w-full min-w-0";

export const carouselOverlayFrameClasses = "relative isolate h-full";

/** One slide in view: no gap, no edge fade, no room for shadows. A finger moves one slide and never the browser's history. */
export const carouselOverlayViewportClasses = cn(
  "h-full overflow-x-auto overflow-y-hidden overscroll-x-contain outline-none",
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  "data-[overflowing=true]:cursor-grab data-[dragging]:cursor-grabbing data-[overflowing=true]:select-none",
  carouselViewportSnapClasses,
);

export const carouselOverlayExtentClasses = "h-full w-full";

/** As wide as the row; the slides after the first run past its end. */
export const carouselOverlayTrackClasses =
  "flex h-full w-full [&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]";

/**
 * `snap-always`: a hard flick still stops at the next slide. The width is 100%, not `100cqw`: a container length has a new
 * value in every box width, so a page that gives every element a transition (the usual reduced-motion rule, 0.01ms) moves
 * the slides a frame or more after their box, and the row is measured with the old ones. A percentage never transitions.
 */
export const carouselOverlayItemClasses = "h-full min-w-0 shrink-0 grow-0 basis-full snap-start snap-always overflow-clip data-[out-of-reach]:[scroll-snap-align:none]";

/**
 * 10px in from the edge, centred. On a touch screen under 640px people swipe, so the arrows step aside (a finger
 * reaches the picture through them) but stay for a keyboard and a screen reader, and show while focused.
 */
const carouselOverlayArrowBaseClasses = cn(
  "absolute top-1/2 z-10 inline-flex -translate-y-1/2",
  "[@media_(pointer:coarse)_and_(max-width:639.98px)]:not-focus-within:pointer-events-none",
  "[@media_(pointer:coarse)_and_(max-width:639.98px)]:not-focus-within:opacity-0",
);

export const carouselOverlayArrowClasses = {
  previous: cn(carouselOverlayArrowBaseClasses, "start-2.5"),
  next: cn(carouselOverlayArrowBaseClasses, "end-2.5"),
};

/** The count, 10px in from the bottom corner. A swipe or a drag passes through it. */
export const carouselOverlayCountClasses =
  "pointer-events-none absolute end-2.5 bottom-2.5 z-10 whitespace-nowrap tabular-nums";
