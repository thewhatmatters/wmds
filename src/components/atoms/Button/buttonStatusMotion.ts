import type { ButtonEmphasis, ButtonRole } from "./buttonStyles";
import type { ButtonStatus } from "./buttonStatusStyles";

/**
 * Motion `animate` targets — CSS vars resolve at runtime for smooth crossfades. The tokens each theme sets, never a
 * `theme.css` alias (`--color-secondary`, `--color-fg`): those resolve on `:root` and keep the page's theme.
 */
export type StatusPaint = {
  backgroundColor: string;
  color: string;
};

const roleIdlePaint: Record<ButtonRole, StatusPaint> = {
  primary: {
    backgroundColor: "var(--color-primary)",
    color: "var(--color-on-primary)",
  },
  secondary: {
    backgroundColor: "var(--color-accent-muted)",
    color: "var(--color-text-primary)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--color-ghost-foreground)",
  },
  destructive: {
    backgroundColor: "var(--color-error)",
    color: "var(--color-on-error)",
  },
  inverse: {
    backgroundColor: "var(--color-on-brand)",
    color: "var(--color-brand)",
  },
  outline: {
    backgroundColor: "transparent",
    color: "var(--color-text-primary)",
  },
  "inverse-outline": {
    backgroundColor: "transparent",
    color: "var(--color-on-brand)",
  },
};

const statusPaint: Record<Exclude<ButtonStatus, "idle">, StatusPaint> = {
  loading: {
    backgroundColor: "var(--color-accent-muted)",
    color: "var(--color-text-primary)",
  },
  success: {
    backgroundColor: "var(--color-success)",
    color: "var(--color-on-success)",
  },
  error: {
    backgroundColor: "var(--color-error)",
    color: "var(--color-on-error)",
  },
};

/** Non-animated shell utilities paired with `animate` paint. */
export const statusShellClasses: Record<ButtonStatus, string> = {
  idle: "",
  loading: "",
  success: "shadow-inset-highlight",
  error: "",
};

/** The edge a role rests on. It stays while the button waits; a shadow edge stays through success and error too. */
export const roleEdgeClasses: Record<ButtonRole, string> = {
  primary: "",
  secondary: "shadow-raised",
  ghost: "",
  destructive: "",
  inverse: "shadow-raised",
  outline: "border border-fg",
  "inverse-outline": "border border-on-brand",
};

export function getStatusPaint(status: ButtonStatus, role: ButtonRole): StatusPaint {
  // Loading states Y8: while loading the button keeps its own fill (a primary stays primary) and adds the
  // spinner; a grey fill read as disabled and lowered contrast.
  if (status === "loading") return roleIdlePaint[role];
  return status === "idle" ? roleIdlePaint[role] : statusPaint[status];
}

export function getStatusShellClass(status: ButtonStatus, role: ButtonRole, emphasis?: ButtonEmphasis): string {
  const edge = role === "outline" && emphasis === "quiet" ? "border border-border" : roleEdgeClasses[role];
  // Around a filled green or red pill a drawn border reads as selected or focused: only its width stays, for the size.
  if (edge.startsWith("border") && (status === "success" || status === "error")) {
    return `border border-transparent ${statusShellClasses[status]}`.trimEnd();
  }
  // One shadow at a time: the role's own edge, or the status's highlight where the role has no edge.
  const shell = edge || statusShellClasses[status];
  // Forced colours: every filled pill has an edge. A border is one already, and a ghost has a fill on success and error only.
  const filled = !edge.startsWith("border") && (role !== "ghost" || status === "success" || status === "error");
  return filled ? `${shell} forced-edge`.trimStart() : shell;
}

export const statusIconSpring = {
  type: "spring" as const,
  stiffness: 520,
  damping: 32,
  mass: 0.85,
};

export const statusLabelSpring = {
  type: "spring" as const,
  stiffness: 480,
  damping: 34,
  mass: 0.9,
};
