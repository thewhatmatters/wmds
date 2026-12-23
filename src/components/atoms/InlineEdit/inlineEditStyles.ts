import { cn } from "../../../lib/cn";
import { focusRingTransitionClasses } from "../../../lib/motion";

/**
 * The text keeps its own type: every face, size, weight, line height, tracking and colour is
 * inherited from the element around **InlineEdit** (`p`, `h1`, a list cell), in both states.
 */
const inheritType = "[font:inherit] [letter-spacing:inherit] [text-transform:inherit] text-inherit";

/**
 * The well and the field grow outward by the same inset on all four sides (`--inline-edit-inset`,
 * default 8px): a negative margin and an equal padding, so the words sit exactly where they sat at
 * rest and have equal room above, below and beside them. Same box at rest, on hover and editing.
 */
const wellBox =
  "[--inline-edit-inset:0.5rem] -m-[var(--inline-edit-inset)] p-[var(--inline-edit-inset)] w-[calc(100%+2*var(--inline-edit-inset))] rounded-[var(--radius-surface-sm)]";

export const inlineEditRootClasses = "block min-w-0";

/**
 * Read state: plain text at rest and on hover; the well and a ring on keyboard focus. Hovering
 * changes nothing unless `hoverHint` adds {@link inlineEditReadHoverClasses}.
 */
export const inlineEditReadClasses = cn(
  // The ordinary arrow: hovering shows nothing. Important, so a page's global `button { cursor:
  // pointer }` (unlayered, as in Storybook) can't turn it into a hand.
  "relative block max-w-none !cursor-default text-start whitespace-pre-wrap break-words",
  inheritType,
  wellBox,
  "bg-transparent focus-visible:bg-ghost-hover",
  "outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
  // Phones: no hover, so each block's tap area is at least 44px tall — an invisible layer centred
  // on it, so nothing moves and the field opens with its text in the same place.
  "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:min-h-11 pointer-coarse:after:h-full pointer-coarse:after:-translate-y-1/2 pointer-coarse:after:content-['']",
  focusRingTransitionClasses,
);

/** `hoverHint`: the well and a text cursor on hover. Colour only — the box is the same, so nothing moves. */
export const inlineEditReadHoverClasses = "!cursor-text hover:bg-ghost-hover";

/** Empty value: the placeholder in the muted ink, so the owner sees where to type. */
export const inlineEditPlaceholderClasses = "text-muted";

/** Edit state: the same box as the read state, with the ring always on. No border, no fill change. */
export const inlineEditFieldClasses = cn(
  "block max-w-none resize-none overflow-hidden border-0 bg-ghost-hover",
  inheritType,
  wellBox,
  "outline-none ring-2 ring-focus-ring",
  "aria-invalid:ring-error",
  "read-only:cursor-progress",
  "[field-sizing:content]",
);

/** Counter and message under the field, on the supporting step whatever the text's own size. */
export const inlineEditFootClasses = "flex items-start justify-between gap-3 type-supporting";

/** Space over the foot: clears the 8px the field box reaches below the text, plus 4px. */
export const inlineEditFootSpaceClasses = "mt-3";

export const inlineEditCounterTones = {
  muted: "text-muted",
  warning: "text-warning",
  error: "text-error",
} as const;

export type InlineEditCounterTone = keyof typeof inlineEditCounterTones;

export const inlineEditCounterClasses = "ms-auto shrink-0 tabular-nums";

/** A long word (an email address) breaks at the text's edge instead of running past it. */
export const inlineEditMessageClasses = "min-w-0 wrap-break-word";

export const inlineEditMessageTones = {
  muted: "text-muted",
  warning: "text-warning",
  error: "text-error",
} as const;

/**
 * Where the counter appears and how it reads. The counter counts against the soft `target` when
 * there is one, else the hard `maxLength`, and shows from 80% of that number; past `maxLength` it
 * counts against `maxLength`.
 */
export function inlineEditCount(length: number, maxLength?: number, target?: number) {
  const overMax = maxLength != null && length > maxLength;
  // Past the hard limit the counter reads against it ("293 of 280"), so the number to cut is plain.
  const limit = overMax ? maxLength : (target ?? maxLength);
  const overTarget = target != null && length > target;
  const shown = limit != null && (length >= Math.ceil(limit * 0.8) || overMax);
  const tone: InlineEditCounterTone = overMax ? "error" : overTarget ? "warning" : "muted";
  return { limit, shown, tone, overMax, overTarget };
}
