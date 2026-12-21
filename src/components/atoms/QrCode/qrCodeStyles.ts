/**
 * QR code geometry and colours. A scanner needs dark modules on a light field with a quiet zone
 * around them, so the colours are the base black and white, never theme roles: a dark or scoped
 * theme must not invert the code.
 */

/** Modules of white around the code. The QR standard asks for 4; scanners struggle below 2. */
export const qrCodeDefaultQuietZone = 4;

/** Drawn width and height in CSS pixels, quiet zone included, when `size` is left out. */
export const qrCodeDefaultSize = 160;

/** The light field and the dark modules. Base colours, set as SVG attributes so no theme reaches them. */
export const qrCodeLight = "#ffffff";
export const qrCodeDark = "#000000";

/**
 * `forced-color-adjust: none` keeps Windows High Contrast from repainting the code; `block` drops
 * the inline gap under an SVG; `shrink-0` stops a flex row squeezing it below a scannable size.
 */
export const qrCodeClasses = "block shrink-0 [forced-color-adjust:none]";

/** `size="fill"` — the code takes its container's width and stays square. */
export const qrCodeFillClasses = "h-auto w-full";

/** Number of modules along one side (the longest row or the row count, whichever is larger). */
export function qrCodeModuleCount(modules: readonly (readonly boolean[])[]): number {
  let count = modules.length;
  for (const row of modules) count = Math.max(count, row.length);
  return count;
}

/**
 * One SVG path for every dark module, in module units, offset by the quiet zone. Runs of dark
 * modules in a row are merged into one rectangle, so a 177 × 177 code stays a short string.
 */
export function qrCodePath(modules: readonly (readonly boolean[])[], quietZone = qrCodeDefaultQuietZone): string {
  const offset = Math.max(0, Math.floor(quietZone));
  const parts: string[] = [];
  modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      const start = x;
      while (x < row.length && row[x]) x += 1;
      parts.push(`M${start + offset} ${y + offset}h${x - start}v1h-${x - start}z`);
    }
  });
  return parts.join("");
}

export interface QrCodeSvgMarkupOptions {
  /** Modules of white around the code. Default 4. */
  quietZone?: number;
  /** Width and height of the drawing in pixels. Default 160. Draw at the PNG's pixel size when exporting. */
  size?: number;
  /** Text for the SVG `title`, read by tools that open the file. */
  title?: string;
}

const escapeXml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The same drawing as **QrCode**, as standalone SVG markup — for a "Save" or "Share image" action:
 * load it into an `Image`, draw it on a canvas, and export a PNG.
 */
export function qrCodeSvgMarkup(
  modules: readonly (readonly boolean[])[],
  { quietZone = qrCodeDefaultQuietZone, size = qrCodeDefaultSize, title }: QrCodeSvgMarkupOptions = {},
): string {
  const zone = Math.max(0, Math.floor(quietZone));
  const box = qrCodeModuleCount(modules) + zone * 2;
  const titleTag = title ? `<title>${escapeXml(title)}</title>` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges">` +
    titleTag +
    `<rect width="${box}" height="${box}" fill="${qrCodeLight}"/>` +
    `<path d="${qrCodePath(modules, zone)}" fill="${qrCodeDark}"/>` +
    `</svg>`
  );
}
