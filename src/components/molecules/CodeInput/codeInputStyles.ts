import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";

export const codeInputSizes = ["md", "lg", "auto"] as const;

/** `md` 48×56 cells (phone), `lg` 58×64 (desktop), `auto` — `md` below `md` (768px), `lg` from `md`. */
export type CodeInputSize = (typeof codeInputSizes)[number];

/** Field stack: the cells, then the message. */
export const codeInputRootClasses = "flex w-full min-w-0 flex-col gap-2";

/**
 * The row the real input covers. `w-fit` so the input's box is the cells' box. `code-input-row` (theme)
 * keeps the input invisible over the cells once hydrated, and shows it as a plain field in the same box
 * before hydration (when it holds focus or a value) and with scripting off.
 */
export const codeInputRowClasses = "code-input-row relative flex w-fit max-w-full items-center";

export const codeInputRowGapClasses: Record<CodeInputSize, string> = {
  md: "gap-2",
  lg: "gap-3",
  auto: "gap-2 md:gap-3",
};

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

/** One bordered box per group; 1px `border` lines between its cells. */
export const codeInputGroupClasses = cn(
  "flex overflow-hidden rounded-[var(--radius-control-box)] border divide-x divide-border",
  `transition-[background-color,border-color,box-shadow] ${motionTransition("fast")}`,
);

/** At rest: the input's control border (#8c8c8c), surface ground, raised shadow. */
export const codeInputGroupDefaultClasses = "border-border-control bg-surface shadow-raised";

/** Error: a 2px `--color-error` edge (1px border + 1px inset, so nothing shifts) on the error ground. */
export const codeInputGroupErrorClasses =
  "border-error bg-error-muted shadow-[inset_0_0_0_1px_var(--color-error)]";

export const codeInputGroupDisabledClasses = "opacity-70";

export const codeInputCellSizeClasses: Record<CodeInputSize, string> = {
  md: "h-14 w-12",
  lg: "h-16 w-[58px]",
  auto: "h-14 w-12 md:h-16 md:w-[58px]",
};

/** Digits: 26px medium, centred, tabular. */
export const codeInputCellClasses =
  "relative flex shrink-0 items-center justify-center text-[1.625rem] leading-none font-medium tabular-nums text-fg " +
  `transition-[box-shadow,background-color] ${motionTransition("fast")}`;

/** Verifying (read-only): digits step back. */
export const codeInputCellReadOnlyClasses = "text-muted";

/** The cell the next digit goes in: a 2px inset `--color-primary` ring. */
export const codeInputCellActiveClasses = "shadow-[inset_0_0_0_2px_var(--color-primary)]";

/** Cells inside a select-all (focus selects the code so retyping replaces it). */
export const codeInputCellSelectedClasses = "bg-fill-selected";

export const codeInputCaretClasses = "code-caret pointer-events-none block h-[45%] w-0.5 rounded-full bg-fg";

/** Decorative divider between groups — 16×2 (12×2 on `md`), skeleton colour. */
export const codeInputDividerClasses: Record<CodeInputSize, string> = {
  md: "h-0.5 w-3 shrink-0 rounded-full bg-skeleton",
  lg: "h-0.5 w-4 shrink-0 rounded-full bg-skeleton",
  auto: "h-0.5 w-3 shrink-0 rounded-full bg-skeleton md:w-4",
};

/** Message under the cells. */
export const codeInputMessageClasses = "type-supporting flex items-start gap-1.5";

/** Error: alert icon and text in the error colour. */
export const codeInputMessageErrorClasses = "text-error";

export const codeInputMessageNeutralClasses = "text-muted";

/** Icon optically centred on the caption's first line. */
export const codeInputMessageIconClasses = "mt-0.5";
