import { cn } from "../../../lib/cn";
import {
  qrCodeClasses,
  qrCodeDark,
  qrCodeDefaultQuietZone,
  qrCodeDefaultSize,
  qrCodeFillClasses,
  qrCodeLight,
  qrCodeModuleCount,
  qrCodePath,
} from "./qrCodeStyles";

export {
  qrCodeDefaultQuietZone,
  qrCodeDefaultSize,
  qrCodeModuleCount,
  qrCodePath,
  qrCodeSvgMarkup,
  type QrCodeSvgMarkupOptions,
} from "./qrCodeStyles";

/** Layout-only — margin, alignment, grid placement. Never colours: the code is always dark on white. */
export type QrCodeLayoutClassName = string;

/** A module matrix: rows of modules, `true` for dark. Square, from any QR encoder. */
export type QrCodeModules = readonly (readonly boolean[])[];

export interface QrCodeProps {
  /**
   * The encoded code: rows of modules, `true` for a dark module, as a QR encoder returns them
   * (without its own quiet zone). WMDS does not encode; the app does.
   */
  modules: QrCodeModules;
  /** What the code opens, for screen readers: "QR code for your kit link, pitchkit.so/maya". */
  label: string;
  /**
   * Width and height in CSS pixels, quiet zone included. Default 160. `"fill"` takes the
   * container's width and stays square (a full-screen view). Keep it at 2 px a module or more.
   */
  size?: number | "fill";
  /** Modules of white around the code. Default 4, as the QR standard asks; never below 2. */
  quietZone?: number;
  className?: QrCodeLayoutClassName;
}

/**
 * A QR code drawn from a module matrix: dark modules on white with a quiet zone, whatever the
 * theme, so cameras read it on a dark page. One SVG, named by `label`.
 */
export function QrCode({ modules, label, size = qrCodeDefaultSize, quietZone = qrCodeDefaultQuietZone, className }: QrCodeProps) {
  const zone = Math.max(0, Math.floor(quietZone));
  const box = qrCodeModuleCount(modules) + zone * 2;
  const fill = size === "fill";
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${box} ${box}`}
      width={fill ? undefined : size}
      height={fill ? undefined : size}
      shapeRendering="crispEdges"
      data-slot="qr-code"
      data-modules={qrCodeModuleCount(modules)}
      className={cn(qrCodeClasses, fill && qrCodeFillClasses, className)}
    >
      <rect width={box} height={box} fill={qrCodeLight} />
      <path d={qrCodePath(modules, zone)} fill={qrCodeDark} />
    </svg>
  );
}
