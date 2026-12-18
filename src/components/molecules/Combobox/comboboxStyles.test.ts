import { describe, expect, it } from "vitest";
import { iconButtonInsetHitClasses } from "../../atoms/IconButton/iconButtonStyles";
import { inputEndActionGapClasses, inputSizes, inputTrailingInsetPositionClasses } from "../../atoms/Input/inputShellStyles";
import { comboboxClearTapAreaClasses } from "./comboboxStyles";

/** Pixels of a Tailwind spacing step (`3.5` → 14), `[3.75rem]` → 60. */
function px(classes: string, pattern: RegExp): number {
  const match = classes.match(pattern);
  if (match == null) throw new Error(`No ${pattern} in "${classes}"`);
  const raw = match[1];
  return raw.startsWith("[") ? parseFloat(raw.slice(1)) * 16 : parseFloat(raw) * 4;
}

describe("comboboxClearTapAreaClasses", () => {
  it.each(inputSizes)("%s: a 44 × 44 touch layer that stops at the text and keeps the circle", (size) => {
    const classes = comboboxClearTapAreaClasses[size];
    expect(classes).toContain("pointer-coarse:after:absolute");
    expect(classes).toContain("pointer-coarse:after:content-['']");
    // Only the touch layer: nothing that changes the drawn circle or the layout.
    expect(classes.split(/\s+/).every((token) => token === "relative" || token.startsWith("pointer-coarse:after:"))).toBe(true);

    const icon = px(iconButtonInsetHitClasses[size], /size-([\d.]+)/);
    const y = px(classes, /after:-inset-y-([\d.]+)/);
    const left = px(classes, /after:-left-([\d.]+)/);
    const right = px(classes, /after:-right-([\d.]+)/);
    expect(icon + 2 * y).toBe(44);
    expect(icon + left + right).toBe(44);

    // The button sits `right-*` from the field's end; the text ends at the end padding (`pr-*`).
    const offset = px(inputTrailingInsetPositionClasses[size], /right-([\d.]+)/);
    const padding = px(inputEndActionGapClasses[size], /pr-(\[[\d.]+rem\]|[\d.]+)/);
    expect(offset + icon + left).toBeLessThanOrEqual(padding);
  });
});
