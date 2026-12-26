/**
 * Cluster control scale — canonical heights for Chip + IconButton + compact Button
 * in one row (Card header, filter rails, toolbar groups). Tiers have the size names of the controls: `xs` 28, `sm` 36,
 * `md` 44px (`lg` is 48px, not a tier). See ADR-0011.
 *
 * Implementation uses stable Tailwind spacing utilities (7 / 9 / 11 × 4px base).
 * CSS vars in `src/theme/cluster.css` document the same px for apps — do not use
 * `length:var(--cluster-*)` in component class strings (unreliable in dev CSS order).
 */

export const clusterTiers = ["xs", "sm", "md"] as const;

export type ClusterTier = (typeof clusterTiers)[number];

/** Documented pixel heights at default `--spacing` (4px). */
export const clusterHeightPx: Record<ClusterTier, number> = {
  xs: 28,
  sm: 36,
  md: 44,
};

/** Pill / row height — Chip shells, Button min-height in clusters. */
export const clusterHeightClasses: Record<ClusterTier, string> = {
  xs: "h-7 min-h-7",
  sm: "h-9 min-h-9",
  md: "min-h-11",
};

export const clusterMinHeightClasses: Record<ClusterTier, string> = {
  xs: "min-h-7",
  sm: "min-h-9",
  md: "min-h-11",
};

/** Square hit target — IconButton in clusters. */
export const clusterSquareClasses: Record<ClusterTier, string> = {
  xs: "size-7 shrink-0",
  sm: "size-9 shrink-0",
  md: "size-11 shrink-0",
};

/**
 * Canonical pairing — same cluster tier, same pixel height.
 * A tier has the name of the `size` that gives its height, on the controls that share a row: `xs` 28, `sm` 36, `md` 44px.
 */
export const clusterComponentSizeMap = {
  chip: { xs: "xs", sm: "sm", md: "md" },
  iconButton: { xs: "xs", sm: "sm", md: "md" },
  button: { xs: "xs", sm: "sm", md: "md" },
  segmentedControl: { xs: "xs", sm: "sm", md: "md" },
} as const satisfies Record<string, Record<ClusterTier, string>>;

/** IconButton `size` for a cluster tier — the same name (28px: `xs`). */
export function iconButtonSizeForCluster(tier: ClusterTier): "xs" | "sm" | "md" {
  return clusterComponentSizeMap.iconButton[tier];
}

/** Button `size` for a cluster tier — compact actions beside chips. */
export function buttonSizeForCluster(tier: ClusterTier): "xs" | "sm" | "md" {
  return clusterComponentSizeMap.button[tier];
}
