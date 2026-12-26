import { typographyClass } from "../../../lib/typography";
import { cn } from "../../../lib/cn";
import type { ClusterTier } from "../../../lib/clusterScale";

/** `smd` (32px) sits between `sm` (24px) and `md` (36px). */
export const avatarSizes = ["xsm", "sm", "smd", "md", "lg", "xl"] as const;

export type AvatarSize = (typeof avatarSizes)[number];

/** WMDS avatar scale — media tiers (not cluster hit targets). */
export const avatarSizePx: Record<AvatarSize, number> = {
  xsm: 20,
  sm: 24,
  smd: 32,
  md: 36,
  lg: 48,
  xl: 128,
};

export const avatarShellSizeClasses: Record<AvatarSize, string> = {
  xsm: "size-5",
  sm: "size-6",
  smd: "size-8",
  md: "size-9",
  lg: "size-12",
  xl: "size-32",
};

export const avatarRootClasses = "relative inline-flex shrink-0 overflow-visible";

export const avatarImageClasses = "size-full rounded-full object-cover";

/**
 * `ring`: the 1px hairline is drawn inside the named size (an inset ring), so a 32px avatar is 32px across with its
 * edge, the same as a photo; the initials and the glyph sit in the rest.
 */
export const avatarFallbackShellClasses = cn(
  "flex size-full items-center justify-center rounded-full bg-body ring-1 ring-inset ring-border",
);

export const avatarFallbacks = ["icon", "empty"] as const;

/**
 * What shows when there is no photo and the name gives no initials: `icon` (default) the person glyph, `empty` the
 * circle alone (a brand with no name yet — never a person).
 */
export type AvatarFallback = (typeof avatarFallbacks)[number];

export const avatarAppearances = ["ring", "filled"] as const;

/** `ring` (default): the page ground in a hairline ring. `filled`: the fill token as ground, no ring. */
export type AvatarAppearance = (typeof avatarAppearances)[number];

/**
 * `appearance="filled"` — the fill token (`bg-neutral`, the ground **Input** `muted` uses) with no ring. Initials and
 * the fallback glyph take the muted ink.
 */
export const avatarFallbackFilledShellClasses = "flex size-full items-center justify-center rounded-full bg-neutral";

/**
 * Filled initials: 12px semibold in the muted ink, up to `md` (36px); `lg` and `xl` keep their own step, semibold and
 * muted.
 */
export const avatarFilledInitialsClasses: Record<AvatarSize, string> = {
  xsm: "text-[length:var(--font-size-sm)] font-semibold uppercase leading-none text-muted",
  sm: "text-[length:var(--font-size-sm)] font-semibold uppercase leading-none text-muted",
  smd: "text-[length:var(--font-size-sm)] font-semibold uppercase leading-none text-muted",
  md: "text-[length:var(--font-size-sm)] font-semibold uppercase leading-none text-muted",
  lg: cn(typographyClass("body"), "font-semibold uppercase leading-none text-muted"),
  xl: cn(typographyClass("subheading"), "font-semibold uppercase leading-none text-muted"),
};

export const avatarInitialsClasses: Record<AvatarSize, string> = {
  xsm: cn(typographyClass("caption"), "font-medium uppercase leading-none text-fg"),
  sm: cn(typographyClass("caption"), "font-medium uppercase leading-none text-fg"),
  smd: cn(typographyClass("caption"), "font-medium uppercase leading-none text-fg"),
  md: cn(typographyClass("ui-label"), "font-medium uppercase leading-none text-fg"),
  lg: cn(typographyClass("body"), "font-medium uppercase leading-none text-fg"),
  xl: cn(typographyClass("subheading"), "font-semibold uppercase leading-none text-fg"),
};

/**
 * `logo` with `appearance="filled"`: a one-colour logo drawn as a CSS mask in the ink (`text-fg`), so it takes the
 * theme's text colour. The box is 22px in the 32px size and 16px in the 24px size (about 0.69 of the circle).
 * Forced colours: the system text colour.
 */
export const avatarLogoMaskClasses =
  "block shrink-0 bg-current text-fg [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] forced-colors:bg-[CanvasText] forced-color-adjust-none";

export const avatarLogoBoxClasses: Record<AvatarSize, string> = {
  xsm: "size-3.5",
  sm: "size-4",
  smd: "size-[22px]",
  md: "size-6",
  lg: "size-8",
  xl: "size-22",
};

export const avatarIconClasses: Record<AvatarSize, string> = {
  xsm: "size-2.5 shrink-0 stroke-current text-muted",
  sm: "size-3 shrink-0 stroke-current text-muted",
  smd: "size-3.5 shrink-0 stroke-current text-muted",
  md: "size-4 shrink-0 stroke-current text-muted",
  lg: "size-6 shrink-0 stroke-current text-muted",
  xl: "size-12 shrink-0 stroke-current text-muted",
};

/**
 * Presence dot center on the circle rim — ~50° from east (5 o'clock).
 * Size-independent; 45° overlaps trailing initials on `sm`.
 */
export const avatarPresenceAnchorClasses = cn(
  "absolute -translate-x-1/2 -translate-y-1/2",
  "left-[calc(50%+50%*cos(50deg))] top-[calc(50%+50%*sin(50deg))]",
);

export const avatarPresenceRingClasses = "rounded-full ring-2 ring-surface forced-colors:outline-2 forced-colors:outline-[Canvas]";

/** Cluster row pairing, by height. **Avatar** has its own size names: a 36px row (tier `sm`) takes the 36px avatar (`md`). */
export const avatarSizeForClusterMap: Record<ClusterTier, AvatarSize> = {
  xs: "sm",
  sm: "md",
  md: "lg",
};

export function avatarSizeForCluster(tier: ClusterTier): AvatarSize {
  return avatarSizeForClusterMap[tier];
}

/** One grapheme segmenter for every call (an emoji with joiners or a flag is one grapheme). */
const graphemeSegmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;

function graphemes(word: string): string[] {
  // Without Intl.Segmenter, code points: never half a surrogate pair.
  return graphemeSegmenter != null ? Array.from(graphemeSegmenter.segment(word), (part) => part.segment) : Array.from(word);
}

const letterOrDigit = /[\p{L}\p{N}]/u;

/**
 * Derive 1–2 uppercase initials from a display name, by grapheme, from letters and digits only: "🍕 Pizza Co" → "PC",
 * "👩‍🍳 Kitchen" → "KI", "Éclair Bakery" → "ÉB". A name with no letters or digits ("🍕🍔") gives "" (the fallback
 * shows). The server and the browser agree, so hydration never sees half an emoji.
 */
export function avatarInitialsFromName(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .map((word) => graphemes(word).filter((grapheme) => letterOrDigit.test(grapheme)))
    .filter((word) => word.length > 0);
  if (words.length === 0) {
    return "";
  }
  if (words.length === 1) {
    return words[0]!.slice(0, 2).join("").toUpperCase();
  }
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
}
