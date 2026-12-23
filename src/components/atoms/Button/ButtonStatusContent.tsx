import { useId, type ReactElement } from "react";
import { Check, Loader2, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useTime, useTransform } from "motion/react";
import { cn } from "../../../lib/cn";
import { buttonIconSizeClasses, buttonWrapLabelClasses, type ButtonScale } from "./buttonStyles";
import {
  statusIconSpring,
  statusLabelSpring,
} from "./buttonStatusMotion";
import type { ButtonStatus } from "./buttonStatusStyles";

function StatusLoader({ size }: { size: ButtonScale }) {
  // Loading states Y6: under reduced motion the glyph stays still; the label carries the words.
  // The style is the same on the server and the client (rotate 0 at the first frame), so a reduced-motion reader's
  // hydration matches: the setting only stops the turn.
  const reduce = useReducedMotion();
  const time = useTime();
  const rotate = useTransform(time, (ms) => (reduce ? 0 : (ms / 1000) * 360));

  return (
    <motion.span
      className="inline-flex shrink-0"
      style={{ rotate }}
      aria-hidden
    >
      <Loader2
        className={cn("stroke-current", buttonIconSizeClasses[size])}
        strokeWidth={2}
      />
    </motion.span>
  );
}

function StatusIconGlyph({
  status,
  size,
}: {
  status: Exclude<ButtonStatus, "idle">;
  size: ButtonScale;
}) {
  const iconClass = cn("shrink-0 stroke-current", buttonIconSizeClasses[size]);

  if (status === "loading") {
    return <StatusLoader size={size} />;
  }

  if (status === "success") {
    return <Check className={iconClass} strokeWidth={2.5} aria-hidden />;
  }

  return <X className={iconClass} strokeWidth={2.5} aria-hidden />;
}

/**
 * The status glyph. With `icon`, idle shows that icon and each status morphs out of it — a copy
 * button's Copy glyph turns into the check.
 */
export function ButtonStatusIcon({
  status,
  size,
  icon,
  className,
}: {
  status: ButtonStatus;
  size: ButtonScale;
  icon?: ReactElement;
  className?: string;
}) {
  // One layout id per button: a shared one made two status buttons on a page trade (and lose) the glyph.
  const layoutId = `status-icon-${useId()}`;
  if (status === "idle" && icon == null) {
    return null;
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={status}
        layout
        layoutId={layoutId}
        className={cn("inline-flex shrink-0 items-center justify-center", className)}
        initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
        transition={statusIconSpring}
        aria-hidden
      >
        {status === "idle" ? (
          <span
            className={cn(
              "inline-flex shrink-0 [&>svg]:size-full [&>svg]:shrink-0 [&>svg]:stroke-current",
              buttonIconSizeClasses[size],
            )}
          >
            {icon}
          </span>
        ) : (
          <StatusIconGlyph status={status} size={size} />
        )}
      </motion.span>
    </AnimatePresence>
  );
}

export function ButtonStatusLabel({ label, wrap = false, className }: { label: string; wrap?: boolean; className?: string }) {
  return (
    <span className={cn("relative inline-flex items-center justify-center overflow-hidden", className ?? (wrap && "min-w-0"))}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={label}
          layout
          className={cn("inline-block", wrap ? buttonWrapLabelClasses : "whitespace-nowrap")}
          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={statusLabelSpring}
        >
          {label}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
