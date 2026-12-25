import { cn } from "../../../lib/cn";
import { typographyClass } from "../../../lib/typography";
import type { BadgeVariant } from "../../atoms/Badge/Badge";
import type { ButtonSize } from "../../atoms/Button/buttonStyles";

/**
 * `sm` insights rows, `md` a KPI above charts, `lg` the hero figure (`type-display-3`, 24px → 35px), `xl` a
 * header figure (the display face, 28px on phones → 36px from 1280px; the `lg` label, line and layout).
 */
export const statSizes = ["sm", "md", "lg", "xl"] as const;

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

/**
 * `tile` padding: 16px (`sm`) / 20px at normal text. A tile narrower than 14rem (a phone at large text; the width
 * its parent gives it — a percentage padding reads the parent's width) keeps its padding in px, as **Notice** does:
 * 16px at 120% text and larger (20px − the text's growth, never under 16px), so the label keeps the room the larger
 * text needs. At normal text nothing changes, at any width.
 */
export const statShellSizeClasses: Record<StatVariant, Record<StatSize, string>> = {
  tile: {
    sm: "gap-2 p-[clamp(16px,calc((100%_-_14rem)*999),1rem)]",
    md: "gap-3 p-[clamp(max(16px,calc(36px_-_1rem)),calc((100%_-_14rem)*999),1.25rem)]",
    lg: "gap-3 p-[clamp(max(16px,calc(36px_-_1rem)),calc((100%_-_14rem)*999),1.25rem)]",
    xl: "gap-3 p-[clamp(max(16px,calc(36px_-_1rem)),calc((100%_-_14rem)*999),1.25rem)]",
  },
  plain: { sm: "gap-2", md: "gap-3", lg: "gap-3", xl: "gap-3" },
  ruled: { sm: "gap-2 pt-4", md: "gap-3 pt-5", lg: "gap-3 pt-5", xl: "gap-3 pt-5" },
};

export const statLabelRowClasses = "flex flex-wrap items-center gap-2";

export const statLabelStartClasses = "shrink-0";

export const statLabelTextClasses = "min-w-0 flex-1";

export const statLabelEndClasses = "ml-auto shrink-0";

/** Trailing cluster when `end` and `action` share the label row. */
export const statLabelTrailClasses = "ml-auto flex shrink-0 items-center gap-2";

export const statContentClasses = "flex min-w-0 flex-col gap-1";

export const statContentLgClasses = "gap-2";

/**
 * The gap between label row, figure and the line under it: 4px (`sm`, `md`, and `xl` — a card's header figures,
 * set tight), 8px for `lg`.
 */
export function statContentGapClassesFor(size: StatSize) {
  return size === "lg" ? statContentLgClasses : undefined;
}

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
  xl: "size-9",
};

export const statIconButtonSize: Record<StatSize, ButtonSize> = {
  sm: "xs",
  md: "sm",
  lg: "sm",
  xl: "sm",
};

export const statValueRowClasses = "flex flex-wrap items-center gap-x-2 gap-y-1";

export const statValueSizeClasses: Record<StatSize, string> = {
  sm: `${typographyClass("section-heading")} tabular-nums tracking-tight text-fg`,
  md: `${typographyClass("page-heading")} tabular-nums tracking-tight text-fg`,
  lg: "type-display-3 tabular-nums tracking-tight text-fg",
  // The display-3 step with its size token set on the figure: 28px up to 390, 36px from 1280. The knob
  // `--stat-value-size` replaces that size (`[--stat-value-size:2.25rem]`, or `max-xl:[--stat-value-size:1.875rem]`
  // for a phone size).
  xl: "type-display-3 tabular-nums tracking-tight text-fg [--text-display-3-size:var(--stat-value-size,clamp(1.75rem,calc(1.53rem_+_0.9vw),2.25rem))] [--text-display-3-leading:1.1] [--text-display-3-weight:400]",
};

export const statLabelTones = ["muted", "primary"] as const;

/** The label's ink: `muted` (default, the secondary text colour) or `primary` (the text colour). */
export type StatLabelTone = (typeof statLabelTones)[number];

/** The label of a size: sentence case (14px `type-label`) for `lg` and `xl`, the overline below. */
export function statLabelClassesFor(size: StatSize, tone: StatLabelTone = "muted"): string {
  if (tone === "muted") {
    return size === "lg" || size === "xl" ? statLabelLgClasses : cn(statLabelClasses, statLabelTextClasses);
  }
  return size === "lg" || size === "xl"
    ? "type-label min-w-0 flex-1 text-fg"
    : cn(typographyClass("overline"), "text-fg", statLabelTextClasses);
}

/** Visible secondary line — "vs $14,850", "of $1M goal". Figures stay tabular. */
export const statContextClasses = `${typographyClass("caption")} tabular-nums`;

/** Same names as **Badge** `variant` and **Status** `tone`: what a change means, not which way it went. */
export const statContextTones = ["neutral", "success", "destructive"] as const;

export type StatContextTone = (typeof statContextTones)[number];

/**
 * The context line's ink. `neutral` is the muted caption (unchanged). `success` and `destructive` are the
 * semantic text inks (at least 4.5:1 on the surface, and under the hover fill, in light and dark). Colour is
 * never the only signal: the sign in the text ("+38%", "−0.4 pts") carries the meaning.
 */
export const statContextToneClasses: Record<StatContextTone, string> = {
  neutral: statContextClasses,
  success: "type-supporting tabular-nums text-success",
  destructive: "type-supporting tabular-nums text-destructive",
};

/** One line under the figure — "3 new" or "vs last scan". Figures stay tabular. */
export const statDetailClasses = `${typographyClass("caption")} tabular-nums text-muted`;

/** `xl` sets the lines under the figure on the 16px caption line (12px text), the rest on the 20px one. */
function statLineTypeFor(size: StatSize) {
  return size === "xl" ? typographyClass("caption-tight") : typographyClass("caption");
}

/** The context line's classes at a size: `xl` on the 16px caption line, other sizes as `statContextToneClasses`. */
export function statContextToneClassesFor(size: StatSize, tone: StatContextTone) {
  if (size !== "xl") return statContextToneClasses[tone];
  return cn(statLineTypeFor(size), "tabular-nums", tone === "success" && "text-success", tone === "destructive" && "text-destructive");
}

/** The `detail` line (and the unavailable reason) at a size. */
export function statDetailClassesFor(size: StatSize) {
  return size === "xl" ? `${statLineTypeFor(size)} tabular-nums text-muted` : statDetailClasses;
}

/** The unavailable reason line at a size. */
export function statContextClassesFor(size: StatSize) {
  return size === "xl" ? `${statLineTypeFor(size)} tabular-nums` : statContextClasses;
}

/**
 * Loading in a `divided` cell: the label's own text, invisible, holds the label's lines (so a label that wraps when
 * loaded wraps the same while loading) with the bar over its first line; each bar is sized in `em` inside the line box
 * of the text it stands for, so the box is that text's line height whatever the face or size.
 */
export const statDividedLoadingLabelBarClasses = "absolute inset-x-0 top-0 flex h-[1lh] items-center";

/**
 * Loading a `divided` cell whose line under the figure is known (Refresh keeps the last one): the text, laid out
 * unseen (hidden from assistive tech, not selectable, and invisible so find-in-page skips it), holds that line's
 * line boxes, wrapped as the loaded line wraps at any width.
 */
export const statDividedLoadingKnownTextClasses = "invisible select-none";

/** Over that text, a bar in each line box (0.75em tall, centred), the skeleton's own fill and shimmer. */
export const statDividedLoadingKnownBarsClasses =
  "absolute inset-0 [mask-image:repeating-linear-gradient(to_bottom,transparent_0_calc((1lh_-_0.75em)/2),#000_0_calc((1lh_+_0.75em)/2),transparent_0_1lh)]";

/**
 * The lines under the figure while loading — shown (a column) unless `loadingLines` is `0` at that width
 * (`--stat-line-1` below lg, `--stat-line-1-lg` from lg; unset means shown).
 */
export const statDividedLoadingLinesClasses =
  "flex-col [display:var(--stat-line-1,flex)] lg:[display:var(--stat-line-1-lg,var(--stat-line-1,flex))]";

/**
 * The second line under the figure while loading, shown when **Stat.Group** `loadingLines` is 2 at that width
 * (`--stat-line-2` below lg, `--stat-line-2-lg` from lg).
 */
export const statDividedLoadingSecondLineClasses =
  "[display:var(--stat-line-2,none)] lg:[display:var(--stat-line-2-lg,var(--stat-line-2,none))]";

/** Stand-in figure when the source is not wired. */
export const statUnavailableClasses = "type-body text-muted";

export const statLoadingLabelHeights: Record<StatSize, number> = {
  sm: 12,
  md: 14,
  lg: 16,
  xl: 16,
};

export const statLoadingValueHeights: Record<StatSize, number> = {
  sm: 28,
  md: 36,
  lg: 40,
  xl: 44,
};

export const statLoadingContextHeight = 16;

/** A loading bar inside the line box its text takes once loaded (tab tiles), so the tile keeps its height. */
export const statLoadingLineClasses = "flex min-h-[1lh] items-center";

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
 * A tab tile. Text aligns to the start like a plain tile. Every tab has a 2px bar inside its bottom
 * edge (no layout room, so it never moves the content): `border-control` at rest, so an unselected tab
 * reads as pickable (3.36:1 on the light surface, 4.5:1 on the dark one), the muted ink on hover and
 * focus, and the ink when selected. The focus ring sits outside the tile.
 */
export const statTabClasses = cn(
  "relative h-full w-full cursor-pointer overflow-hidden text-start",
  "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:content-['']",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body",
  "disabled:cursor-default disabled:opacity-50",
);

/**
 * The selected tab: the bar in ink. In forced colours it is 4px, inside the tab: at 2px it reads as the tile's own edge,
 * and the `divided` tab's focus outline covers its bottom 2px.
 */
export const statTabSelectedClasses =
  "after:bg-fg after:forced-mark forced-colors:after:bottom-0 forced-colors:after:h-1";

/** An unselected tab: the control-border bar; hover and focus darken it and lay the ghost fill over the surface. */
export const statTabUnselectedClasses = cn(
  "after:bg-border-control",
  "hover:bg-linear-to-b hover:from-ghost-hover hover:to-ghost-hover hover:after:bg-muted",
  "focus-visible:bg-linear-to-b focus-visible:from-ghost-hover focus-visible:to-ghost-hover focus-visible:after:bg-muted",
);

/** Zero-size comma between the parts of a tab's accessible name. */
export const statTabSeparatorClasses = "text-[0px] leading-none";

/**
 * Rows with tabs, and **Stat.Group** `aligned` rows. The label row aligns to the top and a label stops at two lines with an ellipsis (the
 * whole label stays in the text, so in the tab's name). The info action — an **IconButton** `size="sm"`,
 * a 16px glyph in a 36px circle, 44px on touch — overhangs into the tile's padding: its glyph's end edge
 * lines up with the text's end edge and its centre with the label's first line, so the label gives up
 * only the glyph and an 8px gap (24px) — "Typical reach" stays on one line in a 390px phone row.
 */
export const statGroupedLabelRowClasses = "flex items-start gap-2";

export const statGroupedLabelClasses = "line-clamp-2";

/**
 * A label in a `divided` cell breaks only between words: it is never narrower than its longest word. Below `sm`
 * the gap before the info button closes from 8px to 4px. When the longest word still doesn't fit beside the
 * button, the cell goes inline (`statDividedInline*`): the label keeps its place and the button follows its
 * last word on the same line, wrapping with it.
 */
export const statDividedLabelClasses = "min-w-[min-content]";

/** A `divided` cell's label row with a plain tile's button in it: the 8px gap, 4px below `sm`. */
export const statDividedLabelRowGapClasses = "max-sm:gap-1";

/** A `divided` tab's room for its placed button: 24px (16px glyph, 8px gap), 20px below `sm`. */
export const statDividedTabReserveClasses = "max-sm:pe-5";

/**
 * A tab's label row when its button is placed by measuring: the row's room for the button goes at once. Eased (under
 * reduced motion the page's CSS gives every element a 0.01ms transition of every property) the button would be placed
 * after a word still set in the old room, and be drawn beside it until the next measure.
 */
export const statDividedTabRowClasses = "transition-none";

/** Inline: the label row and the label are plain text flow (no clamp), so the button can follow the last word. */
export const statDividedInlineRowClasses = "block";

/**
 * Inline: no floor at the longest word — a word wider than the whole line (a wide face at 200% text, a one-column
 * phone row) breaks inside it rather than run out of its cell. Every word that fits stays whole.
 */
export const statDividedInlineLabelClasses = "block [overflow-wrap:break-word]";

/** Inline: the button's room after the last word (16px glyph, 4px gap), one line tall; a tab's placed button moves onto it. */
export const statDividedInlineAnchorClasses = "ms-1 inline-block h-[1lh] w-4 align-top";

/**
 * Inline: a plain tile's button after the last word — the 36px circle overhangs the line 8px above and below,
 * and its glyph starts 4px after the word (-10px + 4px).
 */
export const statDividedInlineTrailClasses = "-my-2 -ms-1.5 inline-flex items-center gap-2 align-top";

/** A tab's label row keeps the 24px corner free for the action placed over it. */
export const statTabLabelRowReserveClasses = "pe-6";

/**
 * A standalone Stat's action (not in a **Stat.Group**): an **IconButton** overhangs the label row as a `divided`
 * cell's does (8px up and down, 10px toward the end), so the 36px button's glyph ends on the padding line and the
 * label row keeps the label's own height — the label starts at the top padding. A text **Button** action keeps its
 * box (its label would cross the padding).
 */
export const statStandaloneTrailClasses = cn(
  statLabelTrailClasses,
  "has-[>[data-pattern=icon]]:-my-2 has-[>[data-pattern=icon]]:-me-2.5",
);

/** A plain tile's action in a row with tabs: the same overhang, in the label row. */
export const statGroupedTrailClasses = "-my-2 -ms-2.5 -me-2.5 flex shrink-0 items-center gap-2";

/**
 * The info action of a tab, after the tablist in the group grid, placed over its tab's cell at the
 * tile's top-end corner. The wrapper lets presses through; the action takes its own.
 */
export const statTabActionClasses = cn(
  "pointer-events-none relative z-10 self-start justify-self-end *:pointer-events-auto",
  "[grid-column:var(--stat-tab-col)] [grid-row:var(--stat-tab-row)]",
  "lg:[grid-column:var(--stat-tab-col-lg)] lg:[grid-row:var(--stat-tab-row-lg)]",
);

/**
 * Inset of the action from the cell's corner: the tile's border and padding, less the overhang (8px up,
 * 10px toward the end), so it sits where a plain tile's action does.
 */
export const statTabActionPadClasses: Record<StatVariant, Record<StatSize, string>> = {
  tile: { sm: "pe-[7px] pt-[9px]", md: "pe-[11px] pt-[13px]", lg: "pe-[11px] pt-[13px]", xl: "pe-[11px] pt-[13px]" },
  plain: { sm: "-me-2.5 -mt-2", md: "-me-2.5 -mt-2", lg: "-me-2.5 -mt-2", xl: "-me-2.5 -mt-2" },
  ruled: { sm: "-me-2.5 pt-2", md: "-me-2.5 pt-3", lg: "-me-2.5 pt-3", xl: "-me-2.5 pt-3" },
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

export const statGroupVariants = ["grid", "divided"] as const;

/**
 * `divided` rows below lg: `full` puts the first cell across the whole first row (the lead figure) and the rest
 * two across under it — a 1 + 2 phone layout for three figures. From lg the row is `columns` across, as without it.
 */
export type StatGroupLead = "full";

/**
 * **Stat.Group** frame. `grid` (default): separate tiles with a 16px gap. `divided`: one ruled row of
 * cells with no gap, a hairline between columns and between rows and a rule under the row, each cell
 * padded to the card inset, for a header set flush inside a **Card** (as **Card.Media**).
 */
export type StatGroupVariant = (typeof statGroupVariants)[number];

/** `divided`: no gap, the rule under the row. Phones two across, `columns` from lg (as `grid`). */
export function statGroupDividedGridClasses(columns: StatGroupColumns): string {
  const lgCols: Record<StatGroupColumns, string> = {
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
  };

  return cn("@container/stat-row grid grid-cols-2 border-b border-border", lgCols[columns]);
}

/**
 * `divided`, narrow: when the row is under 14rem (a cell under about 7rem — a phone at 200% text) every cell takes a
 * row of its own, with the rule between rows, so a label, its info button and a figure never break or get cut. The
 * width is in rem, so it follows the text size. It wins over the two-across and `lg` placements.
 */
export const statDividedNarrowCellClasses = cn(
  "@max-[14rem]/stat-row:[grid-column:1/-1] @max-[14rem]/stat-row:[grid-row:var(--stat-cell-row-1)]",
  "@max-[14rem]/stat-row:border-s-0",
);

/** `divided`, narrow: the tablist spans one row per cell. */
export const statDividedNarrowTabListClasses = "@max-[14rem]/stat-row:[grid-row:1/span_var(--stat-rows-1)]";

/** `divided`, narrow: a tab's info action over its own row. */
export const statDividedNarrowActionClasses =
  "@max-[14rem]/stat-row:[grid-column:1/-1] @max-[14rem]/stat-row:[grid-row:var(--stat-tab-row-1)]";

/**
 * `divided`: the tablist spans the whole grid (a subgrid), so each tab takes the cell of its place among
 * the children and plain tiles sit between tabs. Plain tiles are placed in the same grid, outside it.
 */
export const statDividedTabListClasses = cn(
  "grid grid-cols-subgrid grid-rows-subgrid",
  "[grid-column:1/-1] [grid-row:1/span_var(--stat-rows)] lg:[grid-row:1/span_var(--stat-rows-lg)]",
);

/**
 * The `divided` cell inset as three variables on the cell (and a tab's action, which sits over it): `--stat-cell-pad`
 * (sides), `--stat-cell-pad-block` (bottom), `--stat-cell-pad-top`, from the knobs. In the narrow one-column form
 * (the row under 14rem — a phone at large text) each is held in px, as **Notice** does: the knob less the text's
 * growth (16px for the default 1rem inset at any text size), never more than the knob and never under 16px, so a
 * label has the room the larger text needs and breaks inside a word only when that word is wider than the cell.
 * At normal text nothing changes.
 */
export const statDividedPadVarClasses = cn(
  "[--stat-cell-pad:var(--stat-divided-inset,var(--card-media-inset,1rem))]",
  "[--stat-cell-pad-block:var(--stat-divided-inset-block,var(--stat-divided-inset,var(--card-media-inset,1rem)))]",
  "[--stat-cell-pad-top:var(--stat-divided-inset-top,var(--stat-divided-inset-block,var(--stat-divided-inset,var(--card-media-inset,1rem))))]",
  "@max-[14rem]/stat-row:[--stat-cell-pad:min(var(--stat-divided-inset,var(--card-media-inset,1rem)),max(16px,calc(var(--stat-divided-inset,var(--card-media-inset,1rem))_+_16px_-_1rem)))]",
  "@max-[14rem]/stat-row:[--stat-cell-pad-block:min(var(--stat-divided-inset-block,var(--stat-divided-inset,var(--card-media-inset,1rem))),max(16px,calc(var(--stat-divided-inset-block,var(--stat-divided-inset,var(--card-media-inset,1rem)))_+_16px_-_1rem)))]",
  "@max-[14rem]/stat-row:[--stat-cell-pad-top:min(var(--stat-divided-inset-top,var(--stat-divided-inset-block,var(--stat-divided-inset,var(--card-media-inset,1rem)))),max(16px,calc(var(--stat-divided-inset-top,var(--stat-divided-inset-block,var(--stat-divided-inset,var(--card-media-inset,1rem))))_+_16px_-_1rem)))]",
);

/**
 * `divided`: a cell at its place (`--stat-cell-*`), padded by `--stat-divided-inset` — default the card inset
 * (`--card-media-inset`, 16px in a layout **Card**). Set the knob on the group (`lg:[--stat-divided-inset:1.5rem]`)
 * for a wider inset; the hairlines, the bar, the focus ring and the loading lines follow the cell.
 * `--stat-divided-inset-block` sets the top and bottom alone; `--stat-divided-inset-top` the top alone (default the
 * block inset) — `xl:[--stat-divided-inset-top:1.25rem]`; the info button follows it.
 */
export const statDividedCellClasses = cn(
  statDividedPadVarClasses,
  "border-border px-[var(--stat-cell-pad)] pt-[var(--stat-cell-pad-top)] pb-[var(--stat-cell-pad-block)]",
  "[grid-column:var(--stat-cell-col)] [grid-row:var(--stat-cell-row)]",
  "lg:[grid-column:var(--stat-cell-col-lg)] lg:[grid-row:var(--stat-cell-row-lg)]",
);

/**
 * Where cell `index` of `count` sits, its hairlines (`className`) and, for a tab, the outer card corners its focus
 * ring follows (`ringClassName`), on phones and from lg.
 */
export function statDividedCell(index: number, count: number, columns: StatGroupColumns, lead?: StatGroupLead) {
  /** `lead="full"` below lg: the first cell takes the whole first row, the rest two across under it. */
  const leadAt = () => {
    const rows = 1 + Math.ceil((count - 1) / 2);
    if (index === 0) {
      return { col: "1 / -1", row: 1, start: false, below: count > 1, topStart: true, topEnd: true, rows };
    }
    const col = (index - 1) % 2;
    const row = Math.floor((index - 1) / 2) + 2;
    return { col: col + 1, row, start: col > 0, below: row < rows, topStart: false, topEnd: false, rows };
  };
  const at = (cols: number) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const rows = Math.ceil(count / cols);
    return {
      col: col + 1,
      row: row + 1,
      start: col > 0,
      below: row < rows - 1,
      topStart: index === 0,
      topEnd: index === Math.min(cols, count) - 1,
      rows,
    };
  };
  const base: { col: number | string; row: number; start: boolean; below: boolean; topStart: boolean; topEnd: boolean; rows: number } =
    lead === "full" ? leadAt() : at(2);
  const lg = at(columns);
  const className = cn(
    base.start && "border-s",
    lg.start ? "lg:border-s" : base.start && "lg:border-s-0",
    base.below && "border-b",
    lg.below ? "lg:border-b" : base.below && "lg:border-b-0",
  );
  // The focus ring layer of a tab cell (a `::before`, so only tabs get it): the card's corner where the cell meets it.
  const ringClassName = cn(
    base.topStart && "before:rounded-ss-[var(--stat-group-corner)]",
    lg.topStart ? "lg:before:rounded-ss-[var(--stat-group-corner)]" : base.topStart && "lg:before:rounded-ss-none",
    base.topEnd && "before:rounded-se-[var(--stat-group-corner)]",
    lg.topEnd ? "lg:before:rounded-se-[var(--stat-group-corner)]" : base.topEnd && "lg:before:rounded-se-none",
  );
  // Narrow (one column): a rule under every cell but the last; only the first meets the card's top corners.
  const last = index === count - 1;
  const narrowClassName = cn(
    statDividedNarrowCellClasses,
    last ? "@max-[14rem]/stat-row:border-b-0" : "@max-[14rem]/stat-row:border-b",
  );
  const narrowRingClassName =
    index === 0
      ? "@max-[14rem]/stat-row:before:rounded-se-[var(--stat-group-corner)]"
      : "@max-[14rem]/stat-row:before:rounded-ss-none @max-[14rem]/stat-row:before:rounded-se-none";
  return {
    base,
    lg,
    narrowRow: index + 1,
    className: cn(className, narrowClassName),
    ringClassName: cn(ringClassName, narrowRingClassName),
  };
}

/**
 * `divided`: the corner the card cuts the row with, so a focus ring in a top corner cell follows it
 * instead of being clipped. Default the layout **Card** shell's radius.
 */
export const statDividedGroupCornerClasses = "[--stat-group-corner:var(--radius-card-shell)]";

/**
 * A tab cell in a `divided` row. No bar at rest: the 3px bar sits on the rule under the cell (it covers
 * the 1px hairline) — ink when selected, the muted ink on hover and focus with the ghost fill. The focus
 * ring is inset on a layer above the bar, so neither the card edge nor the bar hides it.
 */
export const statDividedTabClasses = cn(
  "relative h-full w-full cursor-pointer text-start",
  "after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:content-['']",
  "focus-visible:outline-none before:pointer-events-none before:absolute before:inset-0 before:z-10 before:content-['']",
  "focus-visible:before:ring-2 focus-visible:before:ring-inset focus-visible:before:ring-focus-ring",
  "disabled:cursor-default disabled:opacity-50",
);

export const statDividedTabUnselectedClasses = cn(
  "after:bg-transparent",
  "hover:bg-linear-to-b hover:from-ghost-hover hover:to-ghost-hover hover:after:bg-muted",
  "focus-visible:bg-linear-to-b focus-visible:from-ghost-hover focus-visible:to-ghost-hover focus-visible:after:bg-muted",
);

/**
 * A loading `divided` tab draws no bar, selected or hovered: the row shows its rule only until the figures
 * arrive. The tab keeps `aria-selected` (and `aria-busy`), so assistive tech still hears which one is chosen.
 */
export const statDividedTabLoadingClasses = "after:hidden";

/**
 * A Stat's `action` button in a standalone Stat or a `divided` cell (a tab's, or a plain tile's): on a touch screen the same invisible layer
 * **IconButton** uses elsewhere (Carousel, overlay headers) brings its tap area to 44px, on the button itself, so a
 * press on it reaches the button. The layer is round like the button, so in the row's top-end corner the card's
 * rounded clip does not cut it. At the default inset it stays 2px inside the cell's end and 4px under its top.
 */
export const statDividedActionTapAreaClasses =
  "[&>button]:relative pointer-coarse:[&>button]:after:absolute pointer-coarse:[&>button]:after:-inset-1 pointer-coarse:[&>button]:after:rounded-full pointer-coarse:[&>button]:after:content-['']";

/**
 * A `divided` cell's action draws its focus ring inside its own circle, as the tabs beside it do: the button overhangs
 * the cell's padding by 10px, so a ring around it is cut by the card at a small `--stat-divided-inset`. The overhang
 * grows with the text and the padding of a narrow row doesn't (it is held at 16px), so the ring moves in by that
 * growth and stays at most 10px past the padding at any text size. An outline, so it takes no room and nothing moves.
 */
export const statDividedActionFocusClasses = cn(
  "[&>:is(a,button)]:focus-visible:ring-0 [&>:is(a,button)]:focus-visible:ring-offset-0",
  "[&>:is(a,button)]:focus-visible:[outline:2px_solid_var(--color-focus-ring)]",
  "[&>:is(a,button)]:focus-visible:[outline-offset:calc(8px_-_0.625rem)]",
);

/**
 * A tab's info action in a `divided` cell: the cell inset less the overhang (8px up, 10px toward the end).
 * `transition-none`: **Stat** clears its `translate`, measures where it rests and moves it onto the label's anchor.
 * With no transition of its own it would still get one under reduced motion, where the page's CSS gives every element
 * a 0.01ms transition of every property, and be measured where it was, not where it rests.
 */
export const statDividedTabActionPadClasses = cn(
  statDividedPadVarClasses,
  "transition-none",
  "pe-[calc(var(--stat-cell-pad)_-_10px)] pt-[calc(var(--stat-cell-pad-top)_-_8px)]",
);

/**
 * Plain tiles side by side, before the script measures (the server render and the first paint): a tile next to
 * another plain tile gives its spare height (a stretched row) to its label row, so the figure and the line under it
 * sit at the bottom — level beside a neighbour with a longer label when the lines under the figures match. A tile
 * with no spare height (not stretched) or no plain tile beside it (a map) is unchanged. Once mounted, the tile
 * carries `data-stat-measured` and the measured margin takes over, which also levels differing lines under the
 * figures.
 */
export const statLevelFirstPaintClasses = cn(
  "[&:is([data-stat-level]+*,:has(+[data-stat-level])):not([data-stat-measured])>div]:grow",
  "[&:is([data-stat-level]+*,:has(+[data-stat-level])):not([data-stat-measured])>div>[data-stat-level-row]]:mb-auto",
);
