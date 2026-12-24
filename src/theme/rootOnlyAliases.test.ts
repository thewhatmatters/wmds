import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * `theme.css` names some colours twice: `--color-fg` is `--color-text-primary`. The second name is declared on `:root`
 * only, so `var(--color-fg)` in a style keeps the page's theme inside a wrapper with a theme of its own
 * (`data-theme="dark"` on a section). A Tailwind class (`text-fg`) is safe: `@theme inline` writes the real token.
 */
const src = path.resolve(__dirname, "..");
const read = (file: string) => readFileSync(path.join(src, file), "utf8");
const files = readdirSync(src, { recursive: true, encoding: "utf8" });

const bridge = read("theme/theme.css").match(/@theme inline \{([\s\S]*?)\n\}/)![1]!;
const themed = new Set(
  ["theme/colors.css", "theme/stateColors.css"].flatMap((file) =>
    [...read(file).matchAll(/^\s*(--color-[\w-]+):/gm)].map(([, name]) => name!),
  ),
);
/** Alias → the token to read in its place. */
const aliases = new Map(
  [...bridge.matchAll(/(--color-[\w-]+):\s*var\((--color-[\w-]+)\)/g)]
    .filter(([, name]) => !themed.has(name!))
    .map(([, name, source]) => [name!, source!]),
);

/** `var(--color-fg)`, and Tailwind's short form of it, `bg-(--color-fg)`. */
function rootOnlyAliasesIn(code: string): string[] {
  return [...code.matchAll(/\(\s*(--color-[\w-]+)\s*[,)]/g)].map(([, name]) => name!).filter((name) => aliases.has(name));
}

describe("root-only colour aliases", () => {
  it("knows the aliases, and that each points to a token the themes set", () => {
    expect(aliases.get("--color-fg")).toBe("--color-text-primary");
    expect(aliases.get("--color-secondary")).toBe("--color-accent-muted");
    expect(aliases.get("--color-bg")).toBe("--color-background-body");
    expect(aliases.has("--color-primary")).toBe(false);
    for (const [name, source] of aliases) expect(themed.has(source), `${name} reads ${source}`).toBe(true);
  });

  it("finds one in a style value and in a class", () => {
    expect(rootOnlyAliasesIn('stroke="var(--color-bg)"')).toEqual(["--color-bg"]);
    expect(rootOnlyAliasesIn("bg-(--color-secondary) text-[color:var(--color-fg,#000)]")).toEqual(["--color-secondary", "--color-fg"]);
    expect(rootOnlyAliasesIn("var(--color-text-primary) text-fg")).toEqual([]);
  });

  it("are never read through var() in WMDS: read the token the theme sets", () => {
    const found = files
      .filter((file) => /\.(tsx?|css)$/.test(file) && !/\.test\.tsx?$/.test(file) && file !== path.join("theme", "theme.css"))
      .flatMap((file) => rootOnlyAliasesIn(read(file)).map((name) => `${file}: ${name} → ${aliases.get(name)}`));
    expect(found).toEqual([]);
  });
});
