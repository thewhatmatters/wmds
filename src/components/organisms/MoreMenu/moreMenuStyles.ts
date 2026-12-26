import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";

/** MoreMenu root — inline with header clusters; menu positions via fixed coords. */
export const moreMenuRootClasses = "relative inline-flex shrink-0";

/**
 * `avatar` trigger — a 44px circle the **Avatar** fills. The hover and the open state are a layer over the picture:
 * `overlay-hover` while pointed at, `overlay-pressed` while pressed and while the menu is open.
 */
export const moreMenuAvatarTriggerClasses = cn(
  "relative inline-flex size-11 shrink-0 cursor-pointer rounded-full",
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:transition-colors after:content-['']",
  "not-aria-disabled:hover:after:bg-overlay-hover not-aria-disabled:active:after:bg-overlay-pressed aria-expanded:after:bg-overlay-pressed!",
  motionTransition("fast"),
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body",
  "aria-disabled:cursor-default aria-disabled:opacity-70",
);

/** The **Avatar** at the button's size (it has 36 and 48px, no 44): `!` over its own size; 14px semibold initials. */
export const moreMenuAvatarFillClasses = "block size-full [&>[data-size]]:size-full! [&_span]:font-semibold!";

/**
 * `avatar.label` — the picture, the name and an arrow in one 44px-tall button. It gives up width to the things beside
 * it: the name is cut with "…", and goes (`data-fit="picture"`) when too little of it would show. `min-w-19` is the picture, the gap, the arrow and the end padding.
 */
export const moreMenuNamedRootClasses = "relative inline-flex min-w-19 max-w-full";

export const moreMenuNamedTriggerClasses = cn(
  "group/named inline-flex h-11 min-w-19 max-w-full cursor-pointer items-center gap-2 rounded-full bg-transparent p-0 pe-2 text-start text-fg",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body",
  "aria-disabled:cursor-default aria-disabled:opacity-70",
);

/** The picture in that button: the same circle, with the same layer over it on hover and while the menu is open. */
export const moreMenuNamedPictureClasses = cn(
  "relative inline-flex size-11 shrink-0 rounded-full",
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:transition-colors after:content-['']",
  "group-not-aria-disabled/named:group-hover/named:after:bg-overlay-hover group-not-aria-disabled/named:group-active/named:after:bg-overlay-pressed group-aria-expanded/named:after:bg-overlay-pressed!",
  motionTransition("fast"),
);

export const moreMenuNamedWordsClasses = "inline-flex min-w-0 items-center gap-1";

export const moreMenuNamedLabelClasses = cn(
  typographyClass("ui-label"),
  "min-w-0 truncate font-medium group-data-[fit=picture]/named:hidden",
);

/** The least of a cut name worth showing (rem): about five letters and the "…". */
export const moreMenuNamedLabelMinRem = 4;

/** Least width of a menu with `groups` (rem, so it grows with the text): short names don't make it narrow. */
export const moreMenuGroupsMinWidthRem = 18.5;

/** `groups` — a group's rows, 2px apart as in the list around them. */
export const moreMenuGroupClasses = "m-0 flex list-none flex-col gap-0.5 p-0";

/** `groups` — a group's label, in line with the rows' content. Not a row. */
export const moreMenuGroupLabelClasses = cn(typographyClass("caption"), "px-3.5 pt-2 pb-1 text-muted");

/** `groups` — the hairline between two groups. `shrink-0`: the list is a column, and one that scrolls would press it flat. A border, not a fill:
 * forced colours drop fills. */
export const moreMenuGroupLineClasses = "my-1 h-0 shrink-0 border-t border-border";

/** `groups` — every row's icon or picture is centred on 24px, so the labels line up and the rows are one height. */
export const moreMenuGroupStartClasses =
  "flex min-h-6 min-w-6 items-center justify-center [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:stroke-current";

/** A row with a `disabledReason`: the content is dimmed, not the row's fill, so the keyboard's place stays clear. */
export const moreMenuReasonRowClasses = "aria-disabled:cursor-default! aria-disabled:[&>*]:opacity-70";

/** A long handle among other words (`breaksAmongWords`): whole when it fits on the line, not broken to even out the lines. */
export const moreMenuPlainWrapRowClasses = "text-wrap";
/** The same for a second line, which sets its own wrapping around this. */
export const moreMenuPlainWrapClasses = "block text-wrap";

/** Widest the menu grows for a header — a longer name or handle truncates. */
export const moreMenuMaxWidthPx = 288;

/** `header` — who the menu is for: not a row, not focusable; a hairline under it. */
export const moreMenuHeaderClasses =
  "flex min-w-0 flex-col border-b border-border px-3.5 pt-2 pb-2.5 mb-0.5";

export const moreMenuHeaderTitleClasses = cn(typographyClass("ui-label"), "min-w-0 truncate font-medium text-fg");

export const moreMenuHeaderDescriptionClasses = cn(typographyClass("caption"), "min-w-0 truncate text-muted");

/** `trigger="text"` — the label and the chevron on one line, 6px apart. */
export const moreMenuTextTriggerLabelClasses = "inline-flex items-center gap-1.5 whitespace-nowrap";

/** `trigger="text"` — a 16px chevron in the label's ink. */
export const moreMenuTextTriggerChevronClasses = "size-4 shrink-0 stroke-current";

/**
 * `trigger="text"` `triggerAppearance="link"` — plain underlined words, no fill and no chevron: the hairline
 * underline darkens on hover and while open, a 44px-tall hit area, and the link focus ring.
 */
export const moreMenuLinkTriggerClasses = cn(
  "relative inline-flex min-h-11 shrink-0 cursor-pointer items-center bg-transparent p-0 text-fg whitespace-nowrap",
  typographyClass("ui-label"),
  "underline decoration-solid decoration-border-emphasized underline-offset-4",
  "transition-[color,text-decoration-color] hover:decoration-fg aria-expanded:decoration-fg",
  motionTransition("fast"),
  // One outline, not TextLink's ring: the ring's offset is a second box-shadow, and on a rounded
  // box its anti-aliased edge leaves a faint line at the corners inside the ring.
  "outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
  "aria-disabled:cursor-default aria-disabled:opacity-70 aria-disabled:hover:decoration-border-emphasized",
);
