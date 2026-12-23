import { cn } from "../../../lib/cn";
import { focusRingTransitionClasses } from "../../../lib/motion";

export const selectableCardGroupClasses = "flex w-full flex-col gap-8";

/**
 * The group is a column, so a default stretch would widen a hugged
 * SegmentedControl to the grid. `self-start` keeps `layout="hug"`.
 */
export const selectableCardToggleClasses = "self-start";

/**
 * `grid` — cards in columns; `list` — one row per option with the mark at its end (phones);
 * `responsive` — list below `md`, grid from `md`.
 */
export const selectableCardLayouts = ["grid", "list", "responsive"] as const;

export type SelectableCardLayout = (typeof selectableCardLayouts)[number];

/** Grid columns at each breakpoint; each one left out takes the one below it. */
export type SelectableCardColumns = number | { base?: number; md?: number; lg?: number };

/** Default: two columns on mobile, three from the desktop grid (`lg`). A `responsive` group is a list below `md`, three columns from `md`. */
export const selectableCardDefaultColumns = { base: 2, md: 2, lg: 3 } as const;
export const selectableCardResponsiveDefaultColumns = { base: 3, md: 3, lg: 3 } as const;

/** Columns come from `--selectable-card-cols(-md|-lg)`, set on the container from `columns`. */
export const selectableCardGridClasses = cn(
  "grid gap-3 lg:gap-4",
  "grid-cols-[repeat(var(--selectable-card-cols),minmax(0,1fr))]",
  "md:grid-cols-[repeat(var(--selectable-card-cols-md),minmax(0,1fr))]",
  "lg:grid-cols-[repeat(var(--selectable-card-cols-lg),minmax(0,1fr))]",
);

export const selectableCardListContainerClasses = "flex flex-col gap-2";

export const selectableCardContainerClasses: Record<SelectableCardLayout, string> = {
  grid: selectableCardGridClasses,
  list: selectableCardListContainerClasses,
  responsive: cn(
    "flex flex-col gap-2 md:grid md:gap-3 lg:gap-4",
    "md:grid-cols-[repeat(var(--selectable-card-cols-md),minmax(0,1fr))]",
    "lg:grid-cols-[repeat(var(--selectable-card-cols-lg),minmax(0,1fr))]",
  ),
};

/** Where a grid card's mark sits: `end` (top-end corner, default) or `start` (top-start, over the picture). */
export const selectableCardMarkPositions = ["end", "start"] as const;

export type SelectableCardMarkPosition = (typeof selectableCardMarkPositions)[number];

/** The pick mark's size: `md` (default, 22px) or `lg` (28px — a picker drawn with larger marks). */
export const selectableCardMarkSizes = ["md", "lg"] as const;

export type SelectableCardMarkSize = (typeof selectableCardMarkSizes)[number];

/**
 * `lg` on the mark slot: the unpicked circle, the tick and the number all 28px, the tick glyph 16px and the
 * numeral 14px. Set on the slot (the marks are its children) so every mark — Badge or flush — scales together.
 */
export const selectableCardMarkSizeClasses: Record<SelectableCardMarkSize, string> = {
  md: "",
  lg: "*:!size-7 *:!min-h-7 *:!min-w-7 *:!text-sm [&>*>span]:!size-4 [&>*>svg]:!size-4",
};

/**
 * How options look: `cards` (default — raised cards with a 2px brand border when picked) or `flush` (no card:
 * list rows sit on the page with a hairline between each and under the last; grid tiles are the picture and
 * the words, with a ring on the picture when picked, and a dark pick mark over it). A `responsive` group is
 * flush rows below `md` and flush tiles from `md`.
 */
export const selectableCardAppearances = ["cards", "flush"] as const;

export type SelectableCardAppearance = (typeof selectableCardAppearances)[number];

const selectableCardFocusClasses = cn(
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-body",
  focusRingTransitionClasses,
);

/** Card chrome: surface, radius, soft shadow and the 2px state border. */
const selectableCardChromeClasses = "rounded-[var(--radius-card-shell)] bg-surface shadow-soft-card border-2";

const selectableCardShellClasses = cn("relative flex text-left", selectableCardChromeClasses, selectableCardFocusClasses);

/** Flush: no surface, radius, shadow or border; a row's hairlines come from the list. */
const selectableCardFlushShellClasses = cn("relative flex text-left rounded-[var(--radius-card-body)]", selectableCardFocusClasses);

/** Text-only grid card: room on the end for the corner mark. */
export const selectableCardClasses = cn(selectableCardShellClasses, "min-h-36 flex-col gap-2 p-4 pr-12");

const gridMediaCardClasses = "flex-col gap-2 p-2 pb-3";
const listCardClasses = "min-h-14 flex-row items-center gap-3 p-2 pr-3";
const listRowClasses = "min-h-14 flex-row items-center gap-3 py-3";
const flushTileClasses = "flex-col gap-2";

export interface SelectableCardItemClassOptions {
  layout: SelectableCardLayout;
  hasMedia: boolean;
  markPosition: SelectableCardMarkPosition;
  appearance: SelectableCardAppearance;
}

/** Card, row or tile shell for one option. */
export function selectableCardItemClasses({ layout, hasMedia, markPosition, appearance }: SelectableCardItemClassOptions): string {
  const flush = appearance === "flush";
  // A text-only card keeps room for the corner mark on the side it sits.
  const textGridPad = markPosition === "start" ? "p-4 pl-12" : "p-4 pr-12";
  const textGridPadMd = markPosition === "start" ? "md:p-4 md:pl-12" : "md:p-4 md:pr-12";
  if (flush) {
    if (layout === "grid") return cn(selectableCardFlushShellClasses, flushTileClasses, !hasMedia && "min-h-14 pr-8");
    if (layout === "list") return cn(selectableCardFlushShellClasses, "rounded-none", listRowClasses);
    return cn(selectableCardFlushShellClasses, "rounded-none md:rounded-[var(--radius-card-body)]", listRowClasses, "md:flex-col md:items-stretch md:gap-2 md:py-0");
  }
  if (layout === "grid") {
    return hasMedia
      ? cn(selectableCardShellClasses, gridMediaCardClasses)
      : cn(selectableCardShellClasses, "min-h-36 flex-col gap-2", textGridPad);
  }
  if (layout === "list") return cn(selectableCardShellClasses, listCardClasses, !hasMedia && "pl-4");
  const below = cn(listCardClasses, !hasMedia && "pl-4");
  return hasMedia
    ? cn(selectableCardShellClasses, below, "md:flex-col md:items-stretch md:gap-2 md:p-2 md:pb-3")
    : cn(selectableCardShellClasses, below, "md:min-h-36 md:flex-col md:items-stretch md:gap-2", textGridPadMd);
}

/** Container per appearance; flush rows get a hairline between each and under the last. */
export function selectableCardContainerClassesFor(layout: SelectableCardLayout, appearance: SelectableCardAppearance): string {
  if (appearance !== "flush" || layout === "grid") return selectableCardContainerClasses[layout];
  if (layout === "list") return "flex flex-col divide-y divide-border border-b border-border";
  return cn(
    "flex flex-col divide-y divide-border border-b border-border",
    "md:grid md:gap-x-3 md:gap-y-6 md:divide-y-0 md:border-b-0 lg:gap-x-4",
    "md:grid-cols-[repeat(var(--selectable-card-cols-md),minmax(0,1fr))]",
    "lg:grid-cols-[repeat(var(--selectable-card-cols-lg),minmax(0,1fr))]",
  );
}

/** A picked flush tile: the ring goes on the picture (2px primary, no gap), not on a card. */
export function selectableCardFlushPictureRingClasses(layout: SelectableCardLayout): string {
  if (layout === "grid") return "ring-2 ring-primary";
  if (layout === "responsive") return "md:ring-2 md:ring-primary";
  return "";
}

/** Border colour by state, set one at a time — `border-transparent` in the shell outranked `border-brand`. */
export const selectableCardSelectedClasses = "border-brand";
export const selectableCardUnselectedClasses = "border-transparent";

/** A card that can be picked or unpicked. */
export const selectableCardAvailableClasses = "cursor-pointer";

/**
 * Unavailable (`disabled`, or the group's `max` reached on an unpicked card): dimmed, no pointer
 * change on press, still focusable so the reason is heard. The focus ring stays at full strength
 * because it is drawn on the card's outline, outside the dimmed content.
 */
export const selectableCardUnavailableClasses = "cursor-not-allowed [&>*:not(input)]:opacity-50";

/** A list row's thumbnail: `md` 40px (default) or `lg` 60px (a post picker, where the picture is how people tell posts apart). */
export const selectableCardMediaSizes = ["md", "lg"] as const;

export type SelectableCardMediaSize = (typeof selectableCardMediaSizes)[number];

/** Picture slot — square in a grid card, a 40px or 60px thumbnail in a list row. */
export const selectableCardMediaClasses: Record<SelectableCardLayout, Record<SelectableCardMediaSize, string>> = {
  grid: {
    md: "block aspect-square w-full overflow-hidden rounded-[var(--radius-card-body)] bg-muted-surface [&_img]:size-full [&_img]:object-cover",
    lg: "block aspect-square w-full overflow-hidden rounded-[var(--radius-card-body)] bg-muted-surface [&_img]:size-full [&_img]:object-cover",
  },
  list: {
    md: "block size-10 shrink-0 overflow-hidden rounded-[var(--radius-surface-sm)] bg-muted-surface [&_img]:size-full [&_img]:object-cover",
    lg: "block size-15 shrink-0 overflow-hidden rounded-[var(--radius-surface-sm)] bg-muted-surface [&_img]:size-full [&_img]:object-cover",
  },
  responsive: {
    md: "block size-10 shrink-0 overflow-hidden rounded-[var(--radius-surface-sm)] bg-muted-surface md:aspect-square md:size-auto md:w-full md:rounded-[var(--radius-card-body)] [&_img]:size-full [&_img]:object-cover",
    lg: "block size-15 shrink-0 overflow-hidden rounded-[var(--radius-surface-sm)] bg-muted-surface md:aspect-square md:size-auto md:w-full md:rounded-[var(--radius-card-body)] [&_img]:size-full [&_img]:object-cover",
  },
};

export const selectableCardTextClasses: Record<SelectableCardLayout, string> = {
  grid: "flex min-w-0 flex-col gap-2",
  list: "flex min-w-0 flex-1 flex-col gap-0.5",
  responsive: "flex min-w-0 flex-1 flex-col gap-0.5 md:flex-none md:gap-1",
};

/** The least room the text of a list row with a picture keeps beside the picture and the mark, in rem. */
export const selectableCardTextMinRem = 8;

/**
 * `data-fit="stacked"` on the list (see `useFit`), for a row with a picture: the picture and the mark share the first
 * line, and the text goes under them at the full width. A `responsive` group is a list below `md` only.
 */
export const selectableCardStackedRowClasses: Record<SelectableCardLayout, string> = {
  grid: "",
  list: "group-data-[fit=stacked]/selectable:flex-wrap",
  responsive: "max-md:group-data-[fit=stacked]/selectable:flex-wrap",
};

export const selectableCardStackedTextClasses: Record<SelectableCardLayout, string> = {
  grid: "",
  list: "group-data-[fit=stacked]/selectable:order-1 group-data-[fit=stacked]/selectable:basis-full",
  responsive: "max-md:group-data-[fit=stacked]/selectable:order-1 max-md:group-data-[fit=stacked]/selectable:basis-full",
};

/** `meta` above the title in a grid card or tile, after the description in a list row. */
export const selectableCardMetaOrderClasses: Record<SelectableCardLayout, string> = {
  grid: "order-first min-w-0",
  list: "order-last min-w-0",
  responsive: "order-last min-w-0 md:order-first",
};

/** Text sits in from a media card's edge the same 8px the picture does, plus 4px. */
export const selectableCardMediaTextInsetClasses: Record<SelectableCardLayout, string> = {
  grid: "px-1",
  list: "",
  responsive: "md:px-1",
};

/** Mark: absolute in a grid card's top-end (or top-start) corner; at the row's end in a list row. */
export function selectableCardMarkSlotClassesFor(
  layout: SelectableCardLayout,
  markPosition: SelectableCardMarkPosition,
  appearance: SelectableCardAppearance = "cards",
): string {
  // A flush tile has no padding: the mark sits 8px into the picture. Literal classes, for the Tailwind scan.
  const flush = appearance === "flush";
  const start = markPosition === "start";
  if (layout === "grid") {
    if (flush) return start ? "pointer-events-none absolute top-2 left-2" : "pointer-events-none absolute top-2 right-2";
    return start ? "pointer-events-none absolute top-4 left-4" : "pointer-events-none absolute top-4 right-4";
  }
  if (layout === "list") return "pointer-events-none ml-auto shrink-0";
  const md = flush ? (start ? "md:top-2 md:left-2" : "md:top-2 md:right-2") : start ? "md:top-4 md:left-4" : "md:top-4 md:right-4";
  return cn("pointer-events-none ml-auto shrink-0 md:absolute md:ml-0", md);
}

/** Unchecked corner — same 22px circle as Badge icon-only. Checked state swaps in Badge. */
export const selectableCardMarkClasses = "block size-[1.375rem] rounded-full border border-border bg-surface";

/** On a flush row the circle sits on the page, not a card: the control edge (3:1) keeps it visible. */
export const selectableCardRowMarkClasses = "block size-[1.375rem] rounded-full border border-border-control bg-surface";

/**
 * Over a photo (a flush tile): an outline circle — one light 2px ring with a soft dark shadow round it. The
 * ring holds 3:1 on a dark photo; the shadow's tight edge (1px spread, 55% black) holds it on a light one. No hairlines, so it reads
 * as one ring.
 */
const selectableCardPhotoRingShadow = "shadow-[0_0_1px_1px_rgb(0_0_0/55%),0_1px_4px_rgb(0_0_0/30%)]";
const selectableCardPhotoRingClasses = cn(
  "rounded-full border-2 border-primary-foreground bg-transparent",
  selectableCardPhotoRingShadow,
);

/** Unpicked mark in a flush group, per layout. */
export const selectableCardFlushMarkClasses: Record<SelectableCardLayout, string> = {
  grid: cn("block size-[1.375rem]", selectableCardPhotoRingClasses),
  list: selectableCardRowMarkClasses,
  responsive: cn(
    "block size-[1.375rem] rounded-full border border-border-control bg-surface",
    "md:border-2 md:border-primary-foreground md:bg-transparent md:shadow-[0_0_1px_1px_rgb(0_0_0/55%),0_1px_4px_rgb(0_0_0/30%)]",
  ),
};

/**
 * Picked mark in a flush group: the primary fill with its light numeral (or tick), and a 2px light halo, so
 * the fill holds 3:1 on a light photo and the halo on a dark one.
 */
export const selectableCardFlushPickedMarkClasses =
  "inline-flex size-[1.375rem] items-center justify-center rounded-full bg-primary text-primary-foreground text-xs leading-none font-medium tabular-nums shadow-[0_0_0_2px_var(--color-on-primary)] [&>svg]:size-3 [&>svg]:stroke-current";

/**
 * The state border per appearance. Flush options have no border of their own (a row's hairlines come from
 * the list), so they take no state colour, which would otherwise paint the hairline.
 */
export function selectableCardStateBorderClasses(checked: boolean, appearance: SelectableCardAppearance): string | undefined {
  if (appearance === "flush") return undefined;
  return checked ? selectableCardSelectedClasses : selectableCardUnselectedClasses;
}


/** The group's limit line, shown while `max` is reached. */
export const selectableCardLimitClasses = "text-muted";

/** The limit line and the cards, kept close together under the toggle. */
export const selectableCardBodyClasses = "flex flex-col gap-3";
