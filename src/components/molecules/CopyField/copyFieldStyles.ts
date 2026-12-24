import { cn } from "../../../lib/cn";
import {
  promptBarSendClasses,
  promptBarShellClasses,
  promptBarShellStartPadClasses,
} from "../PromptBar/promptBarStyles";

/** Label, pill, and the blocked-clipboard hint. */
export const copyFieldClasses = "flex w-full min-w-0 flex-col gap-2";

/**
 * Same type step as an Input label (`type-label`). Color is inherited, not `text-fg`,
 * so a parent `text-on-brand` paints the label on a navy field.
 */
export const copyFieldLabelClasses = "type-label";

/**
 * PromptBar's pill. The shell owns the border, radius, and the one inset focus ring.
 * `pl-5` is the same leading inset as a PromptBar with no start slot.
 */
export const copyFieldShellClasses = cn(promptBarShellClasses, promptBarShellStartPadClasses.field);

/** The least room the value keeps beside the button, in rem; under it a value that is cut goes over the button. */
export const copyFieldValueMinRem = 8;

/**
 * Only a field narrower than this, in rem, stacks: a phone at large text. At normal text size a phone's field is
 * wider (208px and up), and keeps its one row.
 */
export const copyFieldStackMaxRem = 13;

/**
 * `data-fit="stacked"` on the shell (see `useFit`): the value on as many lines as it needs, the button under it at
 * the full width. The value keeps its 1.25rem inset.
 */
export const copyFieldShellStackedClasses =
  "group/copy data-[fit=stacked]:flex-col data-[fit=stacked]:items-stretch data-[fit=stacked]:pl-2";

/**
 * Around the input. At rest it has no box of its own. Stacked, it is the box of the drawn value, and the input lies
 * over it unseen: an `<input>` can't wrap, but it keeps the focus, the selection and the copying.
 */
export const copyFieldValueBoxClasses = cn(
  "contents group-data-[fit=stacked]/copy:relative group-data-[fit=stacked]/copy:block",
  "group-data-[fit=stacked]/copy:px-3 group-data-[fit=stacked]/copy:py-2",
  "group-data-[fit=stacked]/copy:[&>div]:absolute group-data-[fit=stacked]/copy:[&>div]:inset-0 group-data-[fit=stacked]/copy:[&>div]:opacity-0",
  "group-data-[fit=stacked]/copy:[&_div]:h-full group-data-[fit=stacked]/copy:[&_input]:h-full",
);

/** The value drawn on lines of its own, in the input's face and ink. Only when stacked. */
export const copyFieldDrawnValueClasses =
  "hidden type-code !font-mono text-fg [overflow-wrap:anywhere] group-data-[fit=stacked]/copy:!block";

/** The input selects all of its value on focus; the drawn value shows it. */
export const copyFieldDrawnSelectionClasses =
  "[box-decoration-break:clone] group-has-[input:focus]/copy:bg-[Highlight] group-has-[input:focus]/copy:text-[HighlightText]";

/** A disabled field dims its value as **Input** does; the drawn value (stacked) matches it. */
export const copyFieldDrawnValueDisabledClasses = "opacity-50";

/**
 * Value track inside the shell. `min-w-0` + `truncate` keep a long key in the track
 * so it never runs under the button, including at 390px. Under {@link copyFieldValueMinRem} the shell stacks.
 */
export const copyFieldValueClasses = "h-9 min-h-9 w-full min-w-0 flex-1 truncate px-0 py-0";

/**
 * Trailing seat — PromptBar's send control. `shrink-0` holds the button's width.
 * The shell owns the focus ring, so the button drops its own. Under the value it is as wide as the shell, with 8px
 * at the sides so a label keeps to one line as long as it can.
 */
// The status button clips its morph with overflow-hidden, which would also clip the touch layer.
export const copyFieldButtonClasses = cn(promptBarSendClasses, "shrink-0 pointer-coarse:overflow-visible group-data-[fit=stacked]/copy:w-full group-data-[fit=stacked]/copy:px-[8px]");

/**
 * Blocked-clipboard hint. Supporting type, color inherited (same reason as the label).
 * Hidden from layout until shown.
 */
export const copyFieldHintClasses = "type-supporting";
