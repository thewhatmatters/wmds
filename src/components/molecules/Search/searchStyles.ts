import { glassSurfaceFillClasses } from "../../../lib/glassSurface";
import { focusRingTransitionClasses } from "../../../lib/motion";

export const searchSizes = ["sm", "md", "lg"] as const;

export type SearchSize = (typeof searchSizes)[number];

export const searchVariants = ["surface", "glass"] as const;

export type SearchVariant = (typeof searchVariants)[number];

const searchShellBaseClasses =
  "relative z-10 flex w-full items-center rounded-[var(--radius-control)] border " +
  // Labels and placeholders F10: the pill's ring is the field's; the inset button shows its own.
  "has-[input:focus-visible]:outline-none has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-focus-ring has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-body " +
  focusRingTransitionClasses;

/**
 * The pill at **Input**'s heights: 36, 44 and 48px. The action inside is a **Button** `xs`, `sm` or `sm` with the same
 * space above, below and at its end: 4px, or 6px in `lg`, the 1px border included.
 */
export const searchShellClasses: Record<SearchSize, string> = {
  sm: `${searchShellBaseClasses} h-9 gap-1.5 pe-[calc(0.25rem-1px)]`,
  md: `${searchShellBaseClasses} h-11 gap-2 pe-[calc(0.25rem-1px)]`,
  lg: `${searchShellBaseClasses} h-12 gap-2 pe-[calc(0.375rem-1px)]`,
};

/**
 * The pill's fill. `glass` is the frosted fill Card and PromptBar use (`--card-glass-tint`,
 * `--card-glass-blur`), for a field over a picture or a scene.
 */
export const searchShellFillClasses: Record<SearchVariant, string> = {
  surface: "bg-surface",
  glass: glassSurfaceFillClasses,
};

/**
 * The pill's resting border. Solid: the control line (3:1). Glass: the hairline elevation edge, as on
 * PromptBar's glass bar; the field is told apart by its fill, its label and the button inside it.
 */
export const searchShellRestBorderClasses: Record<SearchVariant, string> = {
  surface: "border-border-control",
  glass: "border-elevation-edge",
};

/** The pill's border while a validation message shows: the status colour, on either fill. */
export const searchShellStatusBorderClasses = {
  error: "border-error shadow-sm",
  warning: "border-warning shadow-sm",
  success: "border-success shadow-sm",
} as const;

/** The band under the pill tucks up under its lower half, as on Input. */
export const searchBannerSizes: Record<SearchSize, "sm" | "md" | "lg"> = { sm: "sm", md: "md", lg: "lg" };

/**
 * The field inside: **Input**'s text and side padding, and the pill's whole height, so a press beside the words lands in
 * it. On touch it is 44px high in every size; in `sm` that passes the 36px pill by 4px above and below, unseen.
 */
export const searchInlineInputClasses: Record<SearchSize, string> = {
  sm: "h-8.5 min-h-0 px-3 pr-1 text-sm pointer-coarse:-my-1.25 pointer-coarse:h-11 pointer-coarse:text-base leading-none",
  md: "h-10.5 min-h-0 px-3 pr-1 text-sm pointer-coarse:-my-px pointer-coarse:h-11 pointer-coarse:text-base leading-none",
  lg: "h-11.5 min-h-0 px-4 pr-1 text-base leading-none",
};

/** On glass the placeholder steps up to the text colour at 80%, as in PromptBar, so it reads over a bright backdrop. */
export const searchInlineInputVariantClasses: Record<SearchVariant, string> = {
  surface: "",
  glass: "placeholder:!text-[color-mix(in_srgb,var(--color-text-primary)_80%,transparent)]",
};

/** The action's focus ring hugs the button (no offset, as in **PromptBar**), so it never runs over the pill's edge. */
export const searchInsetButtonClasses = "shrink-0 focus-visible:!ring-offset-0";

export const searchButtonSizeClasses: Record<SearchSize, "xs" | "sm"> = {
  sm: "xs",
  md: "sm",
  lg: "sm",
};
