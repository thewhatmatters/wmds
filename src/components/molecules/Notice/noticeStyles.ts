import { typographyClass } from "../../../lib/typography";

export const noticeTones = ["neutral", "info", "success", "warning", "error"] as const;

export type NoticeTone = (typeof noticeTones)[number];

/**
 * The tint is the status colour mixed into the current surface, not the fixed `*-muted` fill.
 * Inside a toned band or a dark theme the surface and `text-fg` swap together, so the body copy
 * keeps its contrast wherever the notice sits.
 *
 * The error tone reads `--notice-error-ground` first, and its body `--notice-error-body` (`noticeErrorBodyClasses`):
 * an app sets them once, where it sets its theme. WMDS never sets them, so without them nothing changes.
 * `--notice-error-underline` goes to the links on it through **TextLink**'s own `--text-link-underline`; unset, that one
 * has no value either and the link keeps its underline.
 */
export const noticeToneClasses: Record<NoticeTone, string> = {
  neutral: "border-border-emphasized bg-surface",
  info: "border-[color-mix(in_srgb,var(--color-info)_32%,transparent)] bg-[color-mix(in_srgb,var(--color-info)_10%,var(--color-background-surface))]",
  success:
    "border-[color-mix(in_srgb,var(--color-success)_32%,transparent)] bg-[color-mix(in_srgb,var(--color-success)_10%,var(--color-background-surface))]",
  warning:
    "border-[color-mix(in_srgb,var(--color-warning)_36%,transparent)] bg-[color-mix(in_srgb,var(--color-warning)_14%,var(--color-background-surface))]",
  error:
    "border-[color-mix(in_srgb,var(--color-error)_32%,transparent)] bg-[var(--notice-error-ground,color-mix(in_srgb,var(--color-error)_10%,var(--color-background-surface)))] [--text-link-underline:var(--notice-error-underline)]",
};

/**
 * A grid: icon, copy, close on the first row; the action row under the copy. A size container, so a narrow
 * notice (under 24rem — a phone, or 200% text, where rem grows) gives the action row the full width, and a very
 * narrow one (under 5rem — an AlertDialog at 320px with 200% text; under 9rem with a close) puts the copy under the
 * icon and the close.
 * The padding is in px, so large text gets the room it needs.
 */
export const noticeClasses =
  "@container/notice grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-[var(--radius-card-shell)] border p-[16px] text-fg";

export const noticeIconClasses = "col-start-1 row-start-1 mt-0.5 shrink-0";

/**
 * An empty track still keeps its column gap, so the copy spans the icon's column when there is no icon and
 * the close's column when there is no close: the line is as long as it was in a flex row. A word longer than the
 * line breaks inside the box instead of running past it.
 */
export const noticeContentClasses =
  "row-start-1 flex min-w-0 flex-col gap-1 [overflow-wrap:break-word] @max-[5rem]/notice:row-start-2 @max-[5rem]/notice:[grid-column:1/-1]";

/** Where the copy and the action row start: after the icon, or at the edge with none. */
export const noticeStartClasses = { icon: "col-start-2", none: "col-start-1" } as const;

/**
 * Where the copy ends: before the close, or at the edge with none. With a close the copy goes under the icon and
 * the close a little earlier, under 9rem (a 288px space at 200% text), since both take room from the line: a word
 * such as "Beekeeping" then stays whole.
 */
export const noticeContentEndClasses = {
  dismiss: "col-end-3 @max-[9rem]/notice:row-start-2 @max-[9rem]/notice:[grid-column:1/-1]",
  none: "col-end-4",
} as const;

export const noticeTitleClasses = `${typographyClass("ui-label")} text-fg`;

export const noticeBodyClasses = `${typographyClass("caption")} text-muted`;

/**
 * The error tone's body: `caption` without its `text-muted`, whose colour is the fallback here. Both classes on one
 * element would leave the colour to their order in the stylesheet.
 */
export const noticeErrorBodyClasses = "type-supporting text-[color:var(--notice-error-body,var(--color-text-secondary))]";

/**
 * Under the copy, so a long link wraps instead of squeezing the text at 390px. In a narrow notice it takes
 * the whole width, under the icon too, so buttons at 200% text stay inside the notice; a button never
 * grows past the row.
 */
export const noticeActionClasses =
  "col-end-4 row-start-2 mt-3 flex min-w-0 flex-wrap items-center gap-2 *:max-w-full @max-[24rem]/notice:col-start-1 @max-[5rem]/notice:row-start-3";

/** With a close, the action row moves under the copy at the same 9rem as the copy. */
export const noticeActionDismissClasses = "@max-[9rem]/notice:row-start-3";

/** The close button: a 28px circle; **IconButton** makes it 44 × 44px to a tap. */
export const noticeDismissClasses =
  "col-start-3 row-start-1 -my-1 -me-1 shrink-0";
