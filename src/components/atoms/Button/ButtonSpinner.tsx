import { cn } from "../../../lib/cn";
import { buttonIconSizeClasses, type ButtonScale } from "./buttonStyles";

/** Loading spinner sized to match {@link ButtonIcon} for the same button size. */
export function ButtonSpinner({ size }: { size: ButtonScale }) {
  return (
    <span
      className={cn(
        "animate-spin motion-reduce:animate-none shrink-0 rounded-full border-2 border-current border-r-transparent",
        buttonIconSizeClasses[size],
      )}
      aria-hidden
    />
  );
}
