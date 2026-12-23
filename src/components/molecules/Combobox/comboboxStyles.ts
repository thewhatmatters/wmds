import type { CSSProperties } from "react";
import type { InputSize } from "../../atoms/Input/inputShellStyles";


/**
 * The clear control's touch layer (`pointer: coarse`): the small circle stays as drawn (20 / 24 / 28px)
 * and an invisible `::after` makes the tap area 44 × 44px. It runs to the field's end edge and stops
 * at the end of the text box (the field's trailing padding), so a tap on the text never clears it.
 * `md` fills the field's height exactly; `lg` sits inside its 48px; `sm` (a 36px field, a 38px end
 * padding) can only reach 44px by passing the field: 4px above and below, 6px past its end.
 */
export const comboboxClearTapAreaClasses: Record<InputSize, string> = {
  sm: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-3 pointer-coarse:after:-left-1.5 pointer-coarse:after:-right-4.5 pointer-coarse:after:content-['']",
  md: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-left-2 pointer-coarse:after:-right-3 pointer-coarse:after:content-['']",
  lg: "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:-left-0.5 pointer-coarse:after:-right-3.5 pointer-coarse:after:content-['']",
};

/** `listHeight`: the tallest the list may be. `lg` is about seven and a half rows with a mouse. */
export const comboboxListMaxHeightPx = { md: 240, lg: 310 } as const;

/** `listAppearance`: the space between the field and the list. */
export const comboboxListOffsetPx = { default: 4, floating: 8 } as const;


/**
 * A row that is shown and reached but not picked (an "Added" tag): the muted ink in place of 50% opacity,
 * so the label and its end text stay readable (4.5:1); an arrow cursor, no pressed look.
 */
export const comboboxUnavailableRowClasses = "cursor-default text-muted";

/**
 * A row with a `start` item, with a mouse: 6px above and below and at least 36px, so a 24px **Avatar** row is 36px
 * like a text row (38px row to row with the 2px gap) and six rows fit in the 240px list. A touch screen keeps 44px.
 */
export const comboboxStartRowClasses = "pointer-fine:min-h-9 pointer-fine:py-1.5";

/**
 * A row's label and the line in an empty list ("No tag matches …", "Suggest …") wrap, and a word longer than the list
 * (a 30-letter tag typed at 390px) breaks anywhere, so nothing is cut at the list's edge.
 */
export const comboboxWrapTextClasses = "min-w-0 whitespace-normal [overflow-wrap:anywhere]";

/**
 * A row brought into view by the arrow keys (or the picked row on open) clears the "N more" line, which rests on the
 * list's 2px inset. A phone: it also keeps half of the next one showing
 * under it, so the list never rests on a whole row while it goes on. Not in a list too low for that (`--combobox-peek`).
 */
export const comboboxRowScrollClasses =
  "scroll-mb-0.5 max-sm:scroll-mb-[var(--combobox-peek,1.25rem)] max-sm:pointer-coarse:scroll-mb-[var(--combobox-peek,1.5rem)]";

/** The "N more" line: over the list's end, or after the last row in a list too low for the line and one whole row. */
export const comboboxMoreLineClasses = "[position:var(--combobox-more-position,sticky)] bottom-0 m-0 bg-surface px-3.5 py-2 text-muted";

/** Set on the list when the line stands after the last row (`comboboxMoreLineSticks`). */
export const comboboxMoreLineAfterRows = { "--combobox-more-position": "static", "--combobox-peek": "0px" } as CSSProperties;

/**
 * A list under 12rem (a phone at 200% text): what sits at a row's end (a group name, a state) goes under the option's
 * name when both don't fit on one line, so the name keeps the row's width and breaks between words.
 */
export const comboboxNarrowWrapClasses = "@max-[12rem]:flex-wrap";
