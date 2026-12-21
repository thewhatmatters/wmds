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

/** How list rows look: `cards` (default — raised cards with a gap) or `rows` (flush rows on the page with hairlines between). */
export const selectableCardListAppearances = ["cards", "rows"] as const;

export type SelectableCardListAppearance = (typeof selectableCardListAppearances)[number];

const selectableCardFocusClasses = cn(
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-focus-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-body",
  focusRingTransitionClasses,
);

/** Card chrome: surface, radius, soft shadow and the 2px state border. */
const selectableCardChromeClasses = "rounded-[var(--radius-card-shell)] bg-surface shadow-soft-card border-2";

const selectableCardShellClasses = cn("relative flex text-left", selectableCardChromeClasses, selectableCardFocusClasses);

/** A flush row: no surface, radius, shadow or border (the pick shows in the mark); hairlines come from the list. */
const selectableCardRowShellClasses = cn("relative flex text-left", selectableCardFocusClasses);

/** Flush below `md`, the card from `md` (`responsive` with `listAppearance="rows"`). */
const selectableCardResponsiveRowShellClasses = cn(
  "relative flex text-left",
  "md:rounded-[var(--radius-card-shell)] md:bg-surface md:shadow-soft-card md:border-2",
  selectableCardFocusClasses,
);

/** Text-only grid card: room on the end for the corner mark. */
export const selectableCardClasses = cn(selectableCardShellClasses, "min-h-36 flex-col gap-2 p-4 pr-12");

const gridMediaCardClasses = "flex-col gap-2 p-2 pb-3";
const listCardClasses = "min-h-14 flex-row items-center gap-3 p-2 pr-3";
const listRowClasses = "min-h-14 flex-row items-center gap-3 py-3";

export interface SelectableCardItemClassOptions {
  layout: SelectableCardLayout;
  hasMedia: boolean;
  markPosition: SelectableCardMarkPosition;
  listAppearance: SelectableCardListAppearance;
}

/** Card or row shell for one option. */
export function selectableCardItemClasses({ layout, hasMedia, markPosition, listAppearance }: SelectableCardItemClassOptions): string {
  const rows = listAppearance === "rows";
  // A text-only card keeps room for the corner mark on the side it sits.
  const textGridPad = markPosition === "start" ? "p-4 pl-12" : "p-4 pr-12";
  const textGridPadMd = markPosition === "start" ? "md:p-4 md:pl-12" : "md:p-4 md:pr-12";
  if (layout === "grid") {
    return hasMedia
      ? cn(selectableCardShellClasses, gridMediaCardClasses)
      : cn(selectableCardShellClasses, "min-h-36 flex-col gap-2", textGridPad);
  }
  if (layout === "list") {
    if (rows) return cn(selectableCardRowShellClasses, listRowClasses);
    return cn(selectableCardShellClasses, listCardClasses, !hasMedia && "pl-4");
  }
  const shell = rows ? selectableCardResponsiveRowShellClasses : selectableCardShellClasses;
  const below = rows ? listRowClasses : cn(listCardClasses, !hasMedia && "pl-4");
  return hasMedia
    ? cn(shell, below, "md:flex-col md:items-stretch md:gap-2 md:p-2 md:pb-3")
    : cn(shell, below, "md:min-h-36 md:flex-col md:items-stretch md:gap-2", textGridPadMd);
}

/** List container per appearance; `rows` sets hairlines between rows and under the last. */
export function selectableCardContainerClassesFor(layout: SelectableCardLayout, listAppearance: SelectableCardListAppearance): string {
  if (listAppearance !== "rows" || layout === "grid") return selectableCardContainerClasses[layout];
  if (layout === "list") return "flex flex-col divide-y divide-border border-b border-border";
  return cn(
    "flex flex-col divide-y divide-border border-b border-border",
    "md:grid md:gap-3 md:divide-y-0 md:border-b-0 lg:gap-4",
    "md:grid-cols-[repeat(var(--selectable-card-cols-md),minmax(0,1fr))]",
    "lg:grid-cols-[repeat(var(--selectable-card-cols-lg),minmax(0,1fr))]",
  );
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

/** Text sits in from a media card's edge the same 8px the picture does, plus 4px. */
export const selectableCardMediaTextInsetClasses: Record<SelectableCardLayout, string> = {
  grid: "px-1",
  list: "",
  responsive: "md:px-1",
};

/** Mark: absolute in a grid card's top-end (or top-start) corner; at the row's end in a list row. */
export function selectableCardMarkSlotClassesFor(layout: SelectableCardLayout, markPosition: SelectableCardMarkPosition): string {
  const corner = markPosition === "start" ? "left-4" : "right-4";
  if (layout === "grid") return cn("pointer-events-none absolute top-4", corner);
  if (layout === "list") return "pointer-events-none ml-auto shrink-0";
  return cn("pointer-events-none ml-auto shrink-0 md:absolute md:top-4 md:ml-0", markPosition === "start" ? "md:left-4" : "md:right-4");
}

/** Unchecked corner — same 22px circle as Badge icon-only. Checked state swaps in Badge. */
export const selectableCardMarkClasses = "block size-[1.375rem] rounded-full border border-border bg-surface";

/** On a flush row the circle sits on the page, not a card: the control edge (3:1) keeps it visible. */
export const selectableCardRowMarkClasses = "block size-[1.375rem] rounded-full border border-border-control bg-surface";
export const selectableCardResponsiveRowMarkClasses =
  "block size-[1.375rem] rounded-full border border-border-control bg-surface md:border-border";

/**
 * The state border per appearance. Flush rows have no border of their own (their hairlines come from the
 * list), so they take no state colour, which would otherwise paint the hairline; a `responsive` group's
 * cards take it from `md`.
 */
export function selectableCardStateBorderClasses(
  checked: boolean,
  layout: SelectableCardLayout,
  listAppearance: SelectableCardListAppearance,
): string | undefined {
  if (listAppearance === "rows" && layout === "list") return undefined;
  if (listAppearance === "rows" && layout === "responsive") return checked ? "md:border-brand" : "md:border-transparent";
  return checked ? selectableCardSelectedClasses : selectableCardUnselectedClasses;
}


/** The group's limit line, shown while `max` is reached. */
export const selectableCardLimitClasses = "text-muted";

/** The limit line and the cards, kept close together under the toggle. */
export const selectableCardBodyClasses = "flex flex-col gap-3";
