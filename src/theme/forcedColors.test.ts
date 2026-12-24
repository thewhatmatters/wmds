import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/** Keyboard focus in forced colours: whatever draws a focus ring (a shadow, which they remove) has an outline there. */
const read = (file: string) => readFileSync(path.resolve(__dirname, file), "utf8");
const css = read("forcedColors.css");

const sources = readdirSync(path.resolve(__dirname, "../components"), { recursive: true, encoding: "utf8" })
  .filter((file) => /\.tsx?$/.test(file) && !/stories|test|Story|Specimen/.test(file))
  .map((file) => [file, read(`../components/${file}`)] as const);

describe("focus in forced colours", () => {
  it("is in the theme, and changes nothing outside forced colours", () => {
    expect(read("theme.css")).toContain('@import "./forcedColors.css";');
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, "").split(/^@utility /m).slice(1);
    expect(rules.length).toBeGreaterThan(8);
    for (const rule of rules) {
      expect(rule).toMatch(/^[a-z-]+ \{\n {2}(@media \(forced-colors: active\) \{\n( {4}.*\n|\n)+ {2}\}|@apply forced-[a-z-]+;)\n\}\s*$/);
    }
  });

  it("covers every focus ring colour of the theme", () => {
    const tokens = [...read("theme.css").matchAll(/--color-([a-z-]*focus-ring):/g)].map(([, name]) => name);
    expect(tokens.length).toBeGreaterThan(3);
    for (const name of tokens) expect(css).toMatch(new RegExp(`@utility ring-${name} \\{\\s*@apply forced-focus-outline;`));
  });

  it("a component whose focus ring has another colour asks for the outline itself", () => {
    for (const [file, source] of sources) {
      for (const [ring, literal] of source.matchAll(/"[^"\n]*focus(?:-visible|-within)?:!?ring-(?!2\b|inset|offset|0\b)([a-z-]+)[^"\n]*"/g)) {
        if (!/focus-ring$/.test(literal!)) expect(`${file} ${ring}`).toMatch(/forced-focus-outline|!ring-surface/);
      }
    }
  });
});

describe("shapes in forced colours", () => {
  it("a shape drawn by its fill alone has a fill there too", () => {
    const shapes = [
      ["atoms/Radio/radioStyles.ts", "radioDotClasses"],
      ["atoms/Switch/switchStyles.ts", "switchTrackCheckedClasses"],
      ["atoms/Switch/switchStyles.ts", "switchThumbUncheckedClasses"],
      ["atoms/Meter/meterStyles.ts", "meterFillClasses"],
      ["atoms/Status/statusDotStyles.ts", "statusDotBaseClasses"],
      ["atoms/Badge/badgeStyles.ts", "badgeStatusDotClasses"],
      ["molecules/Progress/progressStyles.ts", "progressFillClasses"],
      ["molecules/Progress/progressStyles.ts", "progressIndeterminateClasses"],
      ["molecules/StepProgress/stepProgressStyles.ts", "stepProgressSegmentFilledClasses"],
      ["organisms/Carousel/carouselStyles.ts", "carouselProgressThumbClasses"],
      ["organisms/Chart/chartStyles.ts", "chartRankedBarFillClasses"],
    ];
    for (const [file, name] of shapes) {
      const [, value] = read(`../components/${file}`).split(`const ${name} =`);
      expect(value?.split(";\n")[0], name).toContain("forced-mark");
    }
  });
});
