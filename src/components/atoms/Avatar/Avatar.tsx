import { useState, type ImgHTMLAttributes } from "react";
import { User } from "lucide-react";
import { cn } from "../../../lib/cn";
import {
  statusDotBaseClasses,
  statusDotPulseClass,
  statusDotToneClasses,
  type StatusTone,
} from "../Status/statusDotStyles";
import {
  avatarFallbackFilledShellClasses,
  avatarFallbackShellClasses,
  avatarFilledInitialsClasses,
  avatarIconClasses,
  avatarImageClasses,
  avatarInitialsClasses,
  avatarInitialsFromName,
  avatarPresenceAnchorClasses,
  avatarPresenceRingClasses,
  avatarRootClasses,
  avatarShellSizeClasses,
  type AvatarAppearance,
  type AvatarFallback,
  type AvatarSize,
} from "./avatarStyles";

export type { AvatarAppearance, AvatarFallback, AvatarSize } from "./avatarStyles";
export { avatarAppearances, avatarFallbacks, avatarSizeForCluster, avatarSizePx, avatarSizes } from "./avatarStyles";

/** Layout-only — not for size or surface overrides. */
export type AvatarLayoutClassName = string;

export interface AvatarPresence {
  tone: StatusTone;
  /** Screen reader label — e.g. "Online", "Busy". */
  label: string;
  pulsing?: boolean;
}

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "alt" | "children"> {
  /** Display name — alt text, initials source, and accessible name. */
  name: string;
  /** `xsm` 20 / `sm` 24 / `smd` 32 / `md` 36 (default) / `lg` 48 / `xl` 128px. */
  size?: AvatarSize;
  /**
   * How initials and the fallback glyph are drawn (a photo is unchanged). `ring` (default): the page ground in a
   * hairline ring, ink initials. `filled`: the fill token as ground, no ring, 12px semibold muted initials (up to `md`).
   */
  appearance?: AvatarAppearance;
  /**
   * With no photo and no initials (an empty name, or one with no letters or digits such as "🍕🍔"): `icon` (default)
   * the person glyph; `empty` the circle alone, same size and ground as the initials mark — a brand with no name yet.
   * The empty circle is decorative (`aria-hidden`) when `name` is blank, else an image named by `name`.
   */
  fallback?: AvatarFallback;
  presence?: AvatarPresence;
  className?: AvatarLayoutClassName;
}

export function Avatar({
  name,
  src,
  size = "md",
  appearance = "ring",
  fallback = "icon",
  presence,
  className,
  onError,
  ...imgProps
}: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = avatarInitialsFromName(name);
  const showImage = src != null && src.length > 0 && !imageFailed;
  const showInitials = !showImage && initials.length > 0;
  const filled = appearance === "filled";

  return (
    <span
      className={cn(avatarRootClasses, avatarShellSizeClasses[size], className)}
      data-size={size}
      data-appearance={appearance === "filled" ? "filled" : undefined}
    >
      {showImage ? (
        <img
          {...imgProps}
          src={src}
          alt={name}
          className={avatarImageClasses}
          onError={(event) => {
            setImageFailed(true);
            onError?.(event);
          }}
        />
      ) : showInitials ? (
        <span className={filled ? avatarFallbackFilledShellClasses : avatarFallbackShellClasses} role="img" aria-label={name}>
          <span className={filled ? avatarFilledInitialsClasses[size] : avatarInitialsClasses[size]} aria-hidden>
            {initials}
          </span>
        </span>
      ) : fallback === "empty" ? (
        <span
          className={filled ? avatarFallbackFilledShellClasses : avatarFallbackShellClasses}
          data-fallback="empty"
          {...(name.trim().length > 0 ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
        />
      ) : (
        <span className={filled ? avatarFallbackFilledShellClasses : avatarFallbackShellClasses} role="img" aria-label={name}>
          <User strokeWidth={2} className={avatarIconClasses[size]} aria-hidden />
        </span>
      )}

      {presence != null ? (
        <span className={avatarPresenceAnchorClasses}>
          <span
            role="img"
            aria-label={presence.label}
            title={presence.label}
            className={cn(
              avatarPresenceRingClasses,
              statusDotBaseClasses,
              statusDotToneClasses[presence.tone],
              presence.pulsing ? statusDotPulseClass : undefined,
            )}
          />
        </span>
      ) : null}
    </span>
  );
}
