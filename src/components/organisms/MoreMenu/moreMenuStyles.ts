import { cn } from "../../../lib/cn";
import { motionTransition } from "../../../lib/motion";
import { typographyClass } from "../../../lib/typography";

/** MoreMenu root — inline with header clusters; menu positions via fixed coords. */
export const moreMenuRootClasses = "relative inline-flex shrink-0";

/**
 * `avatar` trigger — a 40px circle around a 36px **Avatar**: the 2px halo takes the ghost hover and
 * the open state; on a touch screen an invisible layer brings the tap area to 44px.
 */
export const moreMenuAvatarTriggerClasses = cn(
  "relative inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full",
  "transition-colors hover:bg-ghost-hover",
  motionTransition("fast"),
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-body",
  "pointer-coarse:after:absolute pointer-coarse:after:-inset-0.5 pointer-coarse:after:content-['']",
  "aria-disabled:cursor-default aria-disabled:opacity-70",
);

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
