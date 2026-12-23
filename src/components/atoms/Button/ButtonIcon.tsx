import type { ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { buttonIconSizeClasses, type ButtonScale } from "./buttonStyles";

/** Sized icon wrapper for Button and IconButton — inherits foreground, scales SVG. */
export function ButtonIcon({
  size,
  className,
  children,
}: {
  size: ButtonScale;
  /** Layout-only: its cell, and out of sight under a **Button** `status`. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 text-inherit [&>svg]:size-full [&>svg]:shrink-0 [&>svg]:stroke-current",
        buttonIconSizeClasses[size],
        className,
      )}
      aria-hidden
    >
      {children}
    </span>
  );
}
