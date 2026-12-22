import { useEffect, useState, type ImgHTMLAttributes } from "react";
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
  avatarLogoBoxClasses,
  avatarLogoMaskClasses,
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
   * Use it at `sm` (24px) and larger: at `xsm` (20px) the 12px initials nearly touch the circle.
   */
  appearance?: AvatarAppearance;
  /**
   * With no photo and no initials (an empty name, or one with no letters or digits such as "🍕🍔"): `icon` (default)
   * the person glyph; `empty` the circle alone, same size and ground as the initials mark — a brand with no name yet.
   * The empty circle is decorative (`aria-hidden`) when `name` is blank or `decorative` is set, else an image named by `name`.
   */
  fallback?: AvatarFallback;
  /**
   * The mark is hidden from screen readers (a photo gets `alt=""`; initials, the glyph and the empty circle get
   * `aria-hidden`) — for a row whose visible text already says the name, so it is read once. `presence` keeps its label.
   * Default `false`: the mark is named by `name`.
   */
  decorative?: boolean;
  /**
   * A one-colour logo (an SVG or a PNG with transparency; only its shape is used) drawn in the text colour, with
   * `appearance="filled"`: 22px in the 32px size, 16px in the 24px size. A photo (`src`) wins over it. While the
   * file loads the filled circle is empty (no initials flash first); when it fails, the initials show at the size
   * they always have (or the `fallback`). Served from another origin, the file needs
   * CORS (`Access-Control-Allow-Origin`), as every CSS mask does. Named by `name`.
   */
  logo?: string;
  presence?: AvatarPresence;
  className?: AvatarLayoutClassName;
}

type LogoState = "loading" | "ready" | "failed";

/**
 * A CSS mask gives no load or error event, so the file is loaded once more as an image in CORS mode (the way a
 * mask is fetched): it shows only once that load succeeds.
 */
function useLogoState(logo: string | undefined): LogoState {
  const [state, setState] = useState<{ logo: string | undefined; value: LogoState }>({ logo, value: "loading" });
  useEffect(() => {
    if (logo == null || logo.length === 0) return;
    let live = true;
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    probe.onload = () => {
      if (live) setState({ logo, value: "ready" });
    };
    probe.onerror = () => {
      if (live) setState({ logo, value: "failed" });
    };
    probe.src = logo;
    return () => {
      live = false;
      probe.onload = null;
      probe.onerror = null;
    };
  }, [logo]);
  return state.logo === logo ? state.value : "loading";
}

export function Avatar({
  name,
  src,
  size = "md",
  appearance = "ring",
  fallback = "icon",
  decorative = false,
  logo,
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
  const logoState = useLogoState(filled && !showImage ? logo : undefined);
  const wantsLogo = filled && !showImage && logo != null && logo.length > 0;
  const showLogo = wantsLogo && logoState === "ready";
  const logoLoading = wantsLogo && logoState === "loading";
  const markName = (label: string) =>
    decorative ? { "aria-hidden": true as const } : { role: "img" as const, "aria-label": label };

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
          alt={decorative ? "" : name}
          className={avatarImageClasses}
          onError={(event) => {
            setImageFailed(true);
            onError?.(event);
          }}
        />
      ) : showLogo ? (
        <span className={avatarFallbackFilledShellClasses} data-logo="" {...markName(name)}>
          <span
            className={cn(avatarLogoMaskClasses, avatarLogoBoxClasses[size])}
            style={{ maskImage: `url(${JSON.stringify(logo)})`, WebkitMaskImage: `url(${JSON.stringify(logo)})` }}
            aria-hidden
          />
        </span>
      ) : logoLoading ? (
        <span className={avatarFallbackFilledShellClasses} data-logo="loading" {...markName(name)} />
      ) : showInitials ? (
        <span className={filled ? avatarFallbackFilledShellClasses : avatarFallbackShellClasses} {...markName(name)}>
          <span className={filled ? avatarFilledInitialsClasses[size] : avatarInitialsClasses[size]} aria-hidden>
            {initials}
          </span>
        </span>
      ) : fallback === "empty" ? (
        <span
          className={filled ? avatarFallbackFilledShellClasses : avatarFallbackShellClasses}
          data-fallback="empty"
          {...(name.trim().length > 0 ? markName(name) : { "aria-hidden": true })}
        />
      ) : (
        <span className={filled ? avatarFallbackFilledShellClasses : avatarFallbackShellClasses} {...markName(name)}>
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
