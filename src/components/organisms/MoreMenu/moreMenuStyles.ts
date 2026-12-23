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
