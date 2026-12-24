import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getStatusShellClass } from "../components/atoms/Button/buttonStatusMotion";
import { buttonNavStateClasses, buttonRoleClasses, buttonRoles } from "../components/atoms/Button/buttonStyles";
import { segmentedControlItemSelectedClasses } from "../components/molecules/SegmentedControl/segmentedControlStyles";
import { tabPillItemSelectedClasses } from "../components/organisms/Tab/tabStyles";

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
      ["molecules/CodeInput/codeInputStyles.ts", "codeInputCaretClasses"],
      ["organisms/Carousel/carouselStyles.ts", "carouselProgressThumbClasses"],
      ["organisms/Chart/chartStyles.ts", "chartRankedBarFillClasses"],
    ];
    for (const [file, name] of shapes) {
      const [, value] = read(`../components/${file}`).split(`const ${name} =`);
      expect(value?.split(";\n")[0], name).toContain("forced-mark");
    }
  });

  it("a filled button has an edge; one with a border or no fill has none", () => {
    for (const role of buttonRoles) {
      const filled = !["ghost", "outline", "inverse-outline"].includes(role);
      expect(buttonRoleClasses[role].includes("forced-edge"), role).toBe(filled);
      expect(getStatusShellClass("loading", role).includes("forced-edge"), role).toBe(filled);
      expect(getStatusShellClass("success", role).includes("forced-edge"), role).toBe(filled || role === "ghost");
    }
  });

  it("the chosen item of a set is filled, and its focus is seen on the fill", () => {
    for (const classes of [segmentedControlItemSelectedClasses, tabPillItemSelectedClasses, buttonNavStateClasses(true)]) {
      expect(classes.split(" ")).toEqual(expect.arrayContaining(["forced-chosen", "forced-chosen-focus"]));
    }
    expect(buttonNavStateClasses(false)).not.toContain("forced-");
  });

  it("Stat.Tab's chosen line is 4px inside the tab, so the focus outline leaves half of it in view", () => {
    const [, value] = read("../components/molecules/Stat/statStyles.ts").split("const statTabSelectedClasses =");
    expect(value?.split(";\n")[0]).toContain("after:forced-mark forced-colors:after:bottom-0 forced-colors:after:h-1");
  });

  it("CodeInput's real input stays invisible over the cells, and shows as a plain field before hydration", () => {
    const input = read("codeInput.css");
    expect(input).toContain("forced-color-adjust: var(--code-input-forced, none);");
    expect(input.match(/--code-input-forced: auto;/g)).toHaveLength(input.match(/--code-input-cells: hidden;/g)!.length);
  });
});
