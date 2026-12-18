import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import type { BadgeVariant } from "../../atoms/Badge/Badge";
import type { ButtonSize } from "../../atoms/Button/buttonStyles";

export const statSizes = ["sm", "md", "lg"] as const;

export type StatSize = (typeof statSizes)[number];

export const statTrendDirections = ["up", "down", "neutral", "flat"] as const;

export type StatTrendDirection = (typeof statTrendDirections)[number];

export const statGroupColumns = [2, 3, 4] as const;

export type StatGroupColumns = (typeof statGroupColumns)[number];

export const statVariants = ["tile", "plain", "ruled"] as const;

export type StatVariant = (typeof statVariants)[number];

/** Shell structure; the frame comes from the selected variant. */
export const statShellClasses = "flex min-w-0 flex-col";

/**
 * `tile` is the bordered metric tile (insights row, hero KPI). `plain` is the figure alone, for a
 * surface that already frames it (a card, a band, a picture). `ruled` sits under a hairline, for
 * editorial figure rows.
 */
export const statShellVariantClasses: Record<StatVariant, string> = {
  tile: "rounded-[var(--radius-surface-md)] border border-border bg-surface",
  plain: "",
  ruled: "border-t border-border",
};

export const statShellSizeClasses: Record<StatVariant, Record<StatSize, string>> = {
  tile: { sm: "gap-2 p-4", md: "gap-3 p-5", lg: "gap-3 p-5" },
  plain: { sm: "gap-2", md: "gap-3", lg: "gap-3" },
  ruled: { sm: "gap-2 pt-4", md: "gap-3 pt-5", lg: "gap-3 pt-5" },
};

export const statLabelRowClasses = "flex flex-wrap items-center gap-2";

export const statLabelStartClasses = "shrink-0";

export const statLabelTextClasses = "min-w-0 flex-1";

export const statLabelEndClasses = "ml-auto shrink-0";

/** Trailing cluster when `end` and `action` share the label row. */
export const statLabelTrailClasses = "ml-auto flex shrink-0 items-center gap-2";

export const statContentClasses = "flex min-w-0 flex-col gap-1";

export const statContentLgClasses = "gap-2";

export const statLabelClasses = `${typographyClass("overline")} text-muted`;

/** Hero label — sentence case. `sm` / `md` stay on the overline. */
export const statLabelLgClasses = "type-label min-w-0 flex-1 text-muted";

/**
 * Leading glyph tile. `text-brand-outline` is navy in light (`--color-brand`) and the
 * lifted navy in dark, where `#011272` disappears on the surface.
 */
export const statIconTileClasses =
  "inline-flex shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand-outline";

export const statIconTileSizeClasses: Record<StatSize, string> = {
  sm: "size-7",
  md: "size-8",
  lg: "size-9",
};

export const statIconButtonSize: Record<StatSize, ButtonSize> = {
  sm: "xs",
  md: "sm",
  lg: "sm",
};

export const statValueRowClasses = "flex flex-wrap items-center gap-x-2 gap-y-1";

export const statValueSizeClasses: Record<StatSize, string> = {
  sm: `${typographyClass("section-heading")} tabular-nums tracking-tight text-fg`,
  md: `${typographyClass("page-heading")} tabular-nums tracking-tight text-fg`,
  lg: "type-display-3 tabular-nums tracking-tight text-fg",
};

/** Visible secondary line — "vs $14,850", "of $1M goal". Figures stay tabular. */
export const statContextClasses = `${typographyClass("caption")} tabular-nums`;

/** One line under the figure — "3 new" or "vs last scan". Figures stay tabular. */
export const statDetailClasses = `${typographyClass("caption")} tabular-nums text-muted`;

/** Stand-in figure when the source is not wired. */
export const statUnavailableClasses = "type-body text-muted";

export const statLoadingLabelHeights: Record<StatSize, number> = {
  sm: 12,
  md: 14,
  lg: 16,
};

export const statLoadingValueHeights: Record<StatSize, number> = {
  sm: 28,
  md: 36,
  lg: 40,
};

export const statLoadingContextHeight = 16;

/**
 * The tablist in **Stat.Group**: a subgrid over the cells its tabs take (two across on phones,
 * `columns` from lg), so tab tiles keep the row's tracks and gap beside the plain tiles.
 */
export const statTabListClasses = cn(
  "grid grid-cols-subgrid grid-rows-subgrid",
  "[grid-column:1/span_var(--stat-tabs-span)] [grid-row:1/span_var(--stat-tabs-rows)]",
  "lg:[grid-column:1/span_var(--stat-tabs-span-lg)] lg:[grid-row:1/span_var(--stat-tabs-rows-lg)]",
);

/**
 * A tab tile. Text aligns to the start like a plain tile; the 2px ink underline is drawn inside the
 * bottom edge (no layout room, so it never moves the content). Unselected tabs take the ghost hover
 * fill over their own surface. The focus ring sits outside the tile.
 */
export const statTabClasses = cn(
  "relative h-full w-full cursor-pointer overflow-hidden text-start",
  "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-fg after:opacity-0 after:content-['']",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body",
  "disabled:cursor-default disabled:opacity-50",
);

/** The selected tab: the underline shows. */
export const statTabSelectedClasses = "after:opacity-100";

/** An unselected tab: the ghost hover fill, laid over the tile's own surface. */
export const statTabUnselectedClasses = "hover:bg-linear-to-b hover:from-ghost-hover hover:to-ghost-hover";

/** Zero-size comma between the parts of a tab's accessible name. */
export const statTabSeparatorClasses = "text-[0px] leading-none";

/**
 * Label row of a tab whose info action sits outside the tab: keep the corner free (an **IconButton**
 * `size="sm"` — 36px, 44px on touch) and hold the row at its height, as a plain tile's action does.
 */
export const statTabLabelRowReserveClasses = "min-h-9 pe-11";

/**
 * The info action of a tab, after the tablist in the group grid, placed over its tab's cell at the
 * tile's top-end corner. The wrapper lets presses through; the action takes its own.
 */
export const statTabActionClasses = cn(
  "pointer-events-none relative z-10 self-start justify-self-end *:pointer-events-auto",
  "[grid-column:var(--stat-tab-col)] [grid-row:var(--stat-tab-row)]",
  "lg:[grid-column:var(--stat-tab-col-lg)] lg:[grid-row:var(--stat-tab-row-lg)]",
);

/** Inset of the action from the tile's corner — the tile's own padding, so it lines up with the label row. */
export const statTabActionPadClasses: Record<StatVariant, Record<StatSize, string>> = {
  // The tile's 1px border plus its padding.
  tile: { sm: "pe-[17px] pt-[17px]", md: "pe-[21px] pt-[21px]", lg: "pe-[21px] pt-[21px]" },
  plain: { sm: "", md: "", lg: "" },
  ruled: { sm: "pt-[17px]", md: "pt-[21px]", lg: "pt-[21px]" },
};

export function statGroupGridClasses(columns: StatGroupColumns): string {
  const lgCols: Record<StatGroupColumns, string> = {
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
  };

  return cn("grid grid-cols-2 gap-4", lgCols[columns]);
}

export function statTrendBadgeVariant(direction: StatTrendDirection): BadgeVariant {
  if (direction === "up") {
    return "success";
  }
  if (direction === "down") {
    return "destructive";
  }
  return "neutral";
}
