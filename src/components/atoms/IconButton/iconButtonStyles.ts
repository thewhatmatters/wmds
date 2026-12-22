import type { CSSProperties } from "react";

/** Circular icon-only control — square hit target from {@link iconButtonSizeClasses}. */
export const iconButtonShapeClass = "shrink-0 rounded-[var(--radius-control)]";

/**
 * A 36px (`sm`) button on a touch screen: an invisible layer brings the tap area to 44px without
 * changing the circle (the same layer PromptBar's send button has).
 */
export const iconButtonCoarseTapAreaClasses =
  "relative pointer-coarse:after:absolute pointer-coarse:after:-inset-1 pointer-coarse:after:content-['']";

/**
 * A 32px button on a picture (**Carousel** `controls="overlay"`), for `size="sm"`: the surface fill and ink of **Badge**
 * `emphasis="surface"`, so a rank, a count and the arrows match in every theme; an invisible layer makes the
 * press area 44px. Disabled dims the glyph and keeps the circle. The focus ring is two-tone, ink then surface: one of
 * them stands out on any picture. Forced colors drop shadows, so there the ring is an outline.
 */
export const iconButtonOnPictureClasses =
  "relative !size-8 !bg-surface !text-fg after:absolute after:-inset-1.5 after:rounded-full after:content-[''] " +
  "not-aria-disabled:hover:bg-[image:linear-gradient(var(--color-overlay-hover),var(--color-overlay-hover))] " +
  "not-aria-disabled:active:bg-[image:linear-gradient(var(--color-overlay-pressed),var(--color-overlay-pressed))] " +
  "aria-disabled:!opacity-100 aria-disabled:[&_svg]:opacity-40 " +
  "focus-visible:!ring-surface focus-visible:!ring-offset-fg " +
  "forced-colors:focus-visible:![outline:2px_solid_Highlight] forced-colors:focus-visible:![outline-offset:0px]";

/** Expanded disclosure/menu trigger — retain the ghost hover surface while open. */
export const iconButtonExpandedStyle = {
  backgroundColor: "color-mix(in srgb, currentColor 5%, transparent)",
} satisfies CSSProperties;

/**
 * Toggle pattern, pressed — the pressed overlay (it reads on any surface, in both themes) and a
 * filled glyph, in place of the role's fill. Unpressed toggles keep their role.
 */
export const iconButtonPressedClasses =
  "bg-ghost-active text-fg not-aria-disabled:hover:bg-ghost-active not-aria-disabled:active:bg-ghost-active [&_svg]:fill-current";

/**
 * `tone="muted"` on the ghost role — the glyph in the secondary text colour (`text-muted`, the grey
 * of a card's sub text) at rest, the ink on hover and press, over the usual ghost fills. For an
 * always-visible edit pencil that shouldn't outweigh the content beside it.
 */
export const iconButtonMutedToneClasses =
  "bg-transparent text-muted not-aria-disabled:hover:bg-ghost-hover not-aria-disabled:hover:text-fg not-aria-disabled:active:bg-ghost-active not-aria-disabled:active:text-fg";

/** FAB pattern — raised elevation on primary fill. */
export const iconButtonFabClasses = "shadow-soft-card";

/** Pill shell for a compact row of ghost IconButtons — Pattern: toolbar group. */
export const iconButtonToolbarGroupClasses =
  "inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-surface p-1";

/** Inset dismiss hit targets — removable Chip trailing × (pairs with sm | md | lg). */
export const iconButtonInsetHitClasses: Record<"sm" | "md" | "lg", string> = {
  sm: "size-5",
  md: "size-6",
  lg: "size-7",
};

/** Inset dismiss glyph scale — paired with {@link iconButtonInsetHitClasses}. */
export const iconButtonInsetIconSizeClasses: Record<"sm" | "md" | "lg", string> = {
  sm: "size-2.5 shrink-0 stroke-current",
  md: "size-3 shrink-0 stroke-current",
  lg: "size-3.5 shrink-0 stroke-current",
};

/** Tighter focus ring when nested inside a chip or compact row shell. */
export const iconButtonInsetFocusClasses =
  "focus-visible:ring-offset-1 focus-visible:ring-offset-surface";
