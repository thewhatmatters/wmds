import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { codeInputNativeClasses, codeInputRowClasses } from "../components/molecules/CodeInput/codeInputStyles";

/** CodeInput without JavaScript: the real input is a plain field until the cells can draw it. */
const css = readFileSync(path.resolve(__dirname, "codeInput.css"), "utf8");
const theme = readFileSync(path.resolve(__dirname, "theme.css"), "utf8");

const switches = [
  "--code-input-ink",
  "--code-input-ground",
  "--code-input-edge",
  "--code-input-edge-error",
  "--code-input-focus",
  "--code-input-cells",
];

function block(from: string): string {
  const start = css.indexOf(from);
  expect(start, from).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("}", start));
}

describe("code-input-row", () => {
  it("is in the theme and on the row; the input takes its look from it", () => {
    expect(theme).toContain('@import "./codeInput.css";');
    expect(codeInputRowClasses.split(" ")).toContain("code-input-row");
    expect(codeInputNativeClasses).not.toMatch(/text-transparent|caret-transparent|bg-transparent/);
  });

  it("falls back to an invisible input over visible cells", () => {
    expect(css).toMatch(/color:\s*var\(--code-input-ink,\s*transparent\)/);
    expect(css).toMatch(/caret-color:\s*var\(--code-input-ink,\s*transparent\)/);
    expect(css).toMatch(/visibility:\s*var\(--code-input-cells,\s*visible\)/);
  });

  it("shows the plain field before hydration (focus or a value) and with scripting off", () => {
    const beforeHydration = block("&:not([data-ready]):has(> input:focus),");
    expect(css).toContain("&:not([data-ready]):has(> input:not(:placeholder-shown))");
    const noScript = block("@media (scripting: none) {");
    for (const name of switches) {
      expect(beforeHydration, name).toContain(`${name}:`);
      expect(noScript, name).toContain(`${name}:`);
    }
    expect(noScript).toMatch(/--code-input-cells:\s*hidden/);
  });
});
