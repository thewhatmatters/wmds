import { cn } from "../../../lib/cn";
import { focusRingTransitionClasses } from "../../../lib/motion";

/**
 * The text keeps its own type: every face, size, weight, line height, tracking and colour is
 * inherited from the element around **InlineEdit** (`p`, `h1`, a list cell), in both states.
 */
const inheritType = "[font:inherit] [letter-spacing:inherit] [text-transform:inherit] text-inherit";

/**
 * The hover and focus well sits 6px outside the text on each side and 2px above and below
 * (negative margin, equal padding), so the words never move when it shows.
 */
const wellBox = "-mx-1.5 -my-0.5 px-1.5 py-0.5 rounded-[var(--radius-surface-sm)]";

export const inlineEditRootClasses = "block min-w-0";

/** Read state: plain text at rest; the well and a text cursor on hover; a ring on keyboard focus. */
export const inlineEditReadClasses = cn(
  "block w-[calc(100%+0.75rem)] max-w-none cursor-text text-start whitespace-pre-wrap break-words",
  inheritType,
  wellBox,
  "bg-transparent hover:bg-ghost-hover focus-visible:bg-ghost-hover",
  "outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
  // Phones: no hover, so each block is at least a 44px tap target, its text centred in it.
  "pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center",
  focusRingTransitionClasses,
);

/** Empty value: the placeholder in the muted ink, so the owner sees where to type. */
export const inlineEditPlaceholderClasses = "text-muted";

/** Edit state: the same box as the read state, with the ring always on. No border, no fill change. */
export const inlineEditFieldClasses = cn(
  "block w-[calc(100%+0.75rem)] max-w-none resize-none overflow-hidden border-0 bg-ghost-hover",
  inheritType,
  wellBox,
  "outline-none ring-2 ring-focus-ring",
  "aria-invalid:ring-error",
  "read-only:cursor-progress",
  "[field-sizing:content] pointer-coarse:min-h-11",
);

/** Counter and message under the field, on the supporting step whatever the text's own size. */
export const inlineEditFootClasses = "mt-1.5 flex items-start justify-between gap-3 type-supporting";

export const inlineEditCounterTones = {
  muted: "text-muted",
  warning: "text-warning",
  error: "text-error",
} as const;

export type InlineEditCounterTone = keyof typeof inlineEditCounterTones;

export const inlineEditCounterClasses = "ms-auto shrink-0 tabular-nums";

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
