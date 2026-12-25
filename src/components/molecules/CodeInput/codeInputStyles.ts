import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

export const codeInputSizes = ["md", "lg", "auto"] as const;

/** `md` 48×56 cells (phone), `lg` 58×64 (desktop), `auto` — `md` below `md` (768px), `lg` from `md`. */
export type CodeInputSize = (typeof codeInputSizes)[number];

/** Field stack: the cells, then the message. */
export const codeInputRootClasses = "flex w-full min-w-0 flex-col gap-2";

/**
 * The row the real input covers, as wide as its cells at full size and never wider than its place, so the
 * input's box is the cells' box. `code-input-row` (theme) keeps the input invisible over the cells once
 * hydrated, and shows it as a plain field in the same box before hydration (when it holds focus or a value)
 * and with scripting off; it also makes the row a container, which costs nothing because its width is set here.
 *
 * `--code-input-length` and `--code-input-groups` come from the component; the cell and the space between two
 * groups (gap, divider, gap) come from the size.
 */
export const codeInputRowClasses =
  "code-input-row relative max-w-full " +
  "w-[calc(var(--code-input-length)*var(--code-input-cell)+(var(--code-input-groups)-1)*var(--code-input-space)+var(--code-input-groups)*2px)]";

/** Cell width, the gap beside a divider, and the space between two groups (gap + divider + gap). */
export const codeInputRowSizeClasses: Record<CodeInputSize, string> = {
  md: "[--code-input-cell:3rem] [--code-input-gap:0.5rem] [--code-input-space:1.75rem]",
  lg: "[--code-input-cell:58px] [--code-input-gap:0.75rem] [--code-input-space:2.5rem]",
  auto:
    "[--code-input-cell:3rem] [--code-input-gap:0.5rem] [--code-input-space:1.75rem] " +
    "md:[--code-input-cell:58px] md:[--code-input-gap:0.75rem] md:[--code-input-space:2.5rem]",
};

/**
 * The drawn cells. Groups share the row while every cell keeps its digit and 8px on both sides; when they
 * can't, they wrap onto rows of their own, each filling the row. CSS alone, so the server HTML is already right.
 */
export const codeInputCellsClasses = "flex flex-wrap gap-x-(--code-input-space) gap-y-(--code-input-gap)";

/**
 * A divider sits in the space before its group. On a row of its own a group starts at the row's edge, so its
 * divider falls outside the row, where this clip hides it. The clip leaves one gap of room on every side for
 * the groups' shadow.
 */
export const codeInputCellsDividedClasses = "[clip-path:inset(calc(var(--code-input-gap)*-1))]";

/**
 * One group and the divider before it. It starts at its least width (each cell its digit, 8px on both sides and
 * the 1px line) and grows to its share of the row. The digit type is set here, so `1ch` is a digit.
 */
export const codeInputSlotClasses =
  "relative flex min-w-0 text-[1.625rem] leading-none font-medium tabular-nums " +
  "grow-(--code-input-group) basis-[calc(var(--code-input-group)*(1ch+17px)+2px)]";

/** Groups that differ, or more than two: a group alone on its row keeps full-size cells, not wider ones. */
export const codeInputSlotCappedClasses = "max-w-[calc(var(--code-input-group)*var(--code-input-cell)+2px)]";

/**
 * The real input, laid over every cell. It takes the pointer, focus, typing, paste and one-time-code
 * autofill. Its ink, ground, edge and caret come from `code-input-row`: transparent over the cells, a
 * plain field without JS. 26px digits, so iOS doesn't zoom on focus.
 */
export const codeInputNativeClasses =
  "absolute inset-0 z-10 m-0 size-full cursor-text appearance-none p-0 " +
  "disabled:cursor-not-allowed read-only:cursor-default " +
  // Password managers paint their own badge at the end of a field; keep it off the cells.
  "[&::-webkit-contacts-auto-fill-button]:hidden [&::-webkit-credentials-auto-fill-button]:hidden";

/** One bordered box per group. */
export const codeInputGroupClasses = cn(
  "flex min-w-0 flex-1 flex-wrap overflow-hidden rounded-[var(--radius-control-box)] border",
  `transition-[background-color,border-color,box-shadow] ${motionTransition("fast")}`,
);

/**
 * A run of cells in a group, with 1px `border` lines between them. A field with one group holds two runs in its
 * box, so the box can fold into two rows (six cells: three and three); every other group holds one.
 */
export const codeInputRunClasses =
  "flex min-w-0 divide-x divide-border grow-(--code-input-run) basis-[calc(var(--code-input-run)*(1ch+17px))]";

/** The first run's last cell keeps the room for the line after it; the second run draws that line. */
export const codeInputRunFirstClasses = "*:last:border-e *:last:border-transparent";

/**
 * The line between the two runs: before the second run on one row, over it on two. The other of the two lies on
 * the box's own edge, where the box clips it.
 */
export const codeInputRunSecondClasses =
  "relative before:pointer-events-none before:absolute before:-top-px before:-start-px before:end-0 before:bottom-0 " +
  "before:border-t before:border-s before:border-border before:content-['']";

/** At rest: the input's control border (#8c8c8c), surface ground, raised shadow. */
export const codeInputGroupDefaultClasses = "border-border-control bg-surface shadow-raised";

/** Error: a 2px `--color-error` edge (1px border + 1px inset, so nothing shifts) on the error ground. */
export const codeInputGroupErrorClasses =
  "border-error bg-error-muted shadow-[inset_0_0_0_1px_var(--color-error)]";

export const codeInputGroupDisabledClasses = "opacity-70";

export const codeInputCellSizeClasses: Record<CodeInputSize, string> = {
  md: "h-14",
  lg: "h-16",
  auto: "h-14 md:h-16",
};

/** Digits: 26px medium, centred, tabular (type from the group). Equal shares of the group's width (from 1px: the line in it). */
export const codeInputCellClasses =
  "relative flex min-w-0 grow basis-px items-center justify-center text-fg " +
  `transition-[box-shadow,background-color] ${motionTransition("fast")}`;

/** Verifying (read-only): digits step back. */
export const codeInputCellReadOnlyClasses = "text-muted";

/** The cell the next digit goes in: a 2px inset `--color-primary` ring. */
export const codeInputCellActiveClasses = "shadow-[inset_0_0_0_2px_var(--color-primary)] forced-focus-outline-inset";

/** Cells inside a select-all (focus selects the code so retyping replaces it). */
export const codeInputCellSelectedClasses = "bg-fill-selected forced-focus-outline-inset";

export const codeInputCaretClasses = "code-caret pointer-events-none block h-[45%] w-0.5 rounded-full bg-fg forced-mark";

const codeInputDividerBaseClasses =
  "absolute inset-y-0 start-[calc(var(--code-input-gap)-var(--code-input-space))] my-auto h-0.5 rounded-full bg-skeleton forced-mark";

/** Decorative divider in the space before a group — 16×2 (12×2 on `md`), skeleton colour. */
export const codeInputDividerClasses: Record<CodeInputSize, string> = {
  md: `${codeInputDividerBaseClasses} w-3`,
  lg: `${codeInputDividerBaseClasses} w-4`,
  auto: `${codeInputDividerBaseClasses} w-3 md:w-4`,
};

/** Message under the cells. */
export const codeInputMessageClasses = "type-supporting flex items-start gap-1.5";

/** Error: alert icon and text in the error colour. */
export const codeInputMessageErrorClasses = "text-error";

export const codeInputMessageNeutralClasses = "text-muted";

/** Icon optically centred on the caption's first line. */
export const codeInputMessageIconClasses = "mt-0.5";
