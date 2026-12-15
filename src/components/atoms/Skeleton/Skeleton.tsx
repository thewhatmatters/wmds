import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { readMotionDurationSeconds } from "../../../lib/motion";
import {
  skeletonDelaySeconds,
  skeletonDimensionStyle,
  skeletonHostClasses,
  skeletonRadii,
  skeletonShimmerBandClasses,
  skeletonShimmerRepeatDelayS,
  type SkeletonRadius,
} from "./skeletonStyles";

export type { SkeletonRadius } from "./skeletonStyles";
export { skeletonRadii };

/** Layout-only — width/height in grids; not for color overrides. */
export type SkeletonLayoutClassName = string;

export interface SkeletonProps {
  /** Block width — number (px) or CSS length. Default `100%`. */
  width?: number | string;
  /** Block height — number (px) or CSS length. Default `100%`. */
  height?: number | string;
  /** Corner radius token — default `container` (12px). */
  radius?: SkeletonRadius;
  /**
   * Stagger index for sequential placeholders (0, 1, 2…).
   * Offsets shimmer delay — wave across skeleton screens.
   */
  index?: number;
  className?: SkeletonLayoutClassName;
  style?: CSSProperties;
}

/**
 * Loading placeholder block — compose into skeleton screens (Card, chart wells, KPI rows).
 * Shimmer sweep via Motion — [skeleton shimmer example](https://motion.dev/examples/react-skeleton-shimmer).
 * Pair with `aria-busy` on the owning region; this shape is decorative (`aria-hidden`).
 */
export function Skeleton({
  width = "100%",
  height = "100%",
  radius = "container",
  index = 0,
  className,
  style,
}: SkeletonProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <span
      className={skeletonHostClasses(radius, className)}
      style={{
        ...skeletonDimensionStyle(width, height),
        ...style,
      }}
      aria-hidden
    >
      {/*
        The band is in the markup on the server and on every client render, so a server-rendered skeleton hydrates
        for a reader who prefers reduced motion: `useReducedMotion()` is false on the server and true on that
        reader's first client render. `motion-reduce:hidden` hides the band before hydration; after it, the band
        doesn't animate either.
      */}
      <motion.span
        aria-hidden
        data-skeleton-shimmer=""
        className={skeletonShimmerBandClasses}
        initial={{ x: "-100%" }}
        animate={shouldReduceMotion ? undefined : { x: "200%" }}
        transition={{
          duration: readMotionDurationSeconds("slow"),
          ease: "linear",
          repeat: Infinity,
          repeatDelay: skeletonShimmerRepeatDelayS,
          delay: skeletonDelaySeconds(index),
        }}
      />
    </span>
  );
}
