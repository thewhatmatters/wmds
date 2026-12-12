import { cn } from "../../../lib/cn";

export const connectionStatuses = ["idle", "pending", "connected", "error"] as const;

/** Where a connection stands: not connected, connecting, connected, or failed. */
export type ConnectionStatus = (typeof connectionStatuses)[number];

/**
 * The box: a `ul` on the page ground with a hairline and the surface radius. A row in `error` turns the
 * hairline to the error colour.
 */
export const connectionListClasses = cn(
  "flex w-full min-w-0 flex-col divide-y divide-border rounded-[var(--radius-surface)] border border-border bg-body px-3.5 md:px-4",
  "has-[>[data-connection-status=error]]:border-error",
);

/**
 * One row. Phones: tile, name and action on a line (the action wraps under them when they don't fit
 * beside it), the note under the whole row. From `md`: a grid with the note under the name.
 */
export const connectionItemClasses = cn(
  "flex flex-wrap items-center gap-x-3 gap-y-2 py-3.5",
  "md:grid md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-4 md:py-4",
);

/** The icon tile: 40px on phones, 48px from `md`; surface fill, hairline, 12px corner; glyph in the text colour. */
export const connectionIconTileClasses = cn(
  "flex size-10 shrink-0 md:col-start-1 md:row-start-1 items-center justify-center rounded-[var(--radius-control-box)] border border-border bg-surface text-fg md:size-12",
  "[&>svg]:size-5 md:[&>svg]:size-6",
);

/** With a note (or an error) under the name, the tile and the action span both lines from `md`. */
export const connectionSpanBothLinesClasses = "md:row-span-2";

/** Name and badge on one line. */
export const connectionNameRowClasses =
  "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 md:col-start-2 md:row-start-1";

/**
 * Phones: the tile and the name stay together as one flex item, as wide as they need; when the action
 * doesn't fit beside them it wraps under them. From `md` the wrapper steps aside (`contents`) and both
 * are grid cells.
 */
export const connectionLeadClasses = "flex min-w-0 flex-auto items-center gap-3 md:contents";

/** With a note under it, the name sits on the line's bottom from `md`. */
export const connectionNameRowWithNoteClasses = "md:self-end";

/** 16px semibold. */
export const connectionNameClasses = "text-base leading-6 font-semibold text-fg";

/** The note, or the error in its place: full width under the row on phones, under the name from `md`. */
export const connectionNoteClasses =
  "type-supporting order-last basis-full md:order-none md:col-start-2 md:row-start-2 md:self-start";

export const connectionNoteToneClasses = {
  note: "text-muted",
  error: "text-error",
} as const;

/** The action, at the end of the first line (centred on both lines from `md`). */
export const connectionActionClasses = "ms-auto flex shrink-0 items-center gap-2 md:col-start-3 md:row-start-1";
