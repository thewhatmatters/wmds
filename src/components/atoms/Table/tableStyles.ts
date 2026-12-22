import { typographyClass } from "../../../lib/typography";

export const tableAligns = ["start", "center", "end"] as const;

/** Horizontal alignment of a column's text — `end` for figures. */
export type TableAlign = (typeof tableAligns)[number];

/** The scroll box. Focusable so a keyboard can scroll a wide table. */
export const tableScrollClasses =
  "w-full max-w-full overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring";

/** A table with a `colgroup` lays its columns out from the `col` widths, so a filled and an empty table match. */
export const tableClasses = `w-full min-w-max caption-bottom border-collapse has-[colgroup]:table-fixed text-fg ${typographyClass("body")}`;

/** `rules="grid"`: a rule between every column and round the outside, so each cell is a ruled box (a pricing grid). */
export const tableGridRulesClasses =
  // Fits its box (equal columns that wrap) instead of growing to its content's width like a data table.
  "!min-w-0 border border-border [&_th]:border-x [&_th]:border-border [&_td]:border-x [&_td]:border-border " +
  // Roomier cells, the same inset in every cell, so a column's content lines up from its header down.
  "[&_th]:px-6 [&_td]:px-6 [&_td]:py-4 lg:[&_th]:px-8 lg:[&_td]:px-8";

/**
 * `fit`: the table takes its box's width instead of its content's, so its cells (header cells too) wrap and a
 * narrow box (a bento cell, a card on a phone) never scrolls sideways. For a few short columns, not a data table.
 */
// Figures (`align="end"`) stay on one line: a date or an amount never breaks.
export const tableFitClasses = "!min-w-0 [&_th]:!whitespace-normal [&_td]:break-words [&_td.tabular-nums]:whitespace-nowrap";

export const tableHeaderClasses = "[&_tr]:border-b [&_tr]:border-border";

export const tableHeaderTones = ["default", "muted"] as const;

/** `TableHeader` `tone`: `default` (today's header) or `muted` (a grey column header row, for a table in a panel). */
export type TableHeaderTone = (typeof tableHeaderTones)[number];

/** `tone="muted"`: the row on the muted fill, 40px tall, labels in the caption style and secondary ink. */
export const tableHeaderMutedClasses =
  "[&_tr]:bg-muted-surface [&_th]:h-10 [&_th]:type-supporting [&_th]:text-muted";

/** `inset`: the first and last columns 20px from the panel's edges, so the table lines up with a band card's insets. */
export const tableInsetClasses = "[&_tr>*:first-child]:ps-5 [&_tr>*:last-child]:pe-5";

/** Only body rows fill on hover: header and footer rows aren't things to pick out, so they stay still. */
export const tableBodyClasses = "[&_tr:last-child]:border-b-0 [@media(hover:hover)]:[&>tr:hover]:bg-ghost-hover";

export const tableFooterClasses = "border-t border-border-emphasized [&>tr]:border-b-0";

export const tableRowClasses = "border-b border-border transition-colors";

/** No text alignment here: `tableAlignClasses[align]` sets it (default `start`), so a head's `align` always wins. */
export const tableHeadClasses = `h-11 px-3 align-middle font-normal whitespace-nowrap ${typographyClass("ui-label")}`;

export const tableCellClasses = "px-3 py-3 align-middle";

/**
 * `stickyHeader` (with `rules="grid"`, which fits its box): the scroll box lets go of its overflow so the header row
 * can stick to the page, and the whole header (every header row) pins to the top (below `--table-sticky-top`, e.g. a fixed nav's height),
 * opaque so the rows slide under them.
 */
export const tableStickyHeaderScrollClasses = "!overflow-visible";
export const tableStickyHeaderClasses =
  "[&_thead]:sticky [&_thead]:top-[var(--table-sticky-top,0px)] [&_thead]:z-10 [&_thead]:bg-body [&_thead]:shadow-[0_1px_0_var(--color-border)]";

/** A header cell that holds more than a label (a package's name, price and action): wraps, sits at the top, roomier. */
export const tableHeadWrapClasses = "!h-auto !whitespace-normal !align-top py-6 lg:py-8";

export const tableCaptionClasses = `mt-3 text-start ${typographyClass("body")} text-muted`;

/** A column pinned to the start edge while the rest scrolls — opaque so cells slide under it. */
export const tableStickyClasses = "sticky start-0 z-10 bg-body";

export const tableAlignClasses: Record<TableAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end tabular-nums",
};
