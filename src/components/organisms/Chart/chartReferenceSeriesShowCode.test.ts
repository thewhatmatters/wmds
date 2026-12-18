import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const storiesSource = readFileSync(join(import.meta.dirname, "Chart.stories.tsx"), "utf8");
const demoSource = readFileSync(join(import.meta.dirname, "chartReferenceSeriesStory.tsx"), "utf8");
const storyStart = storiesSource.indexOf('name: "Pattern — compare to previous period"');
const showCode = storiesSource.slice(storiesSource.indexOf("import {\n  Card,", storyStart));

describe("Pattern — compare to previous period Show code", () => {
  it("is a whole module with package imports and an exported component", () => {
    expect(storyStart).toBeGreaterThan(-1);
    expect(showCode).toContain('from "@thewhatmatters/wmds"');
    expect(showCode).toContain("export function CompareToPreviousPeriod()");
    expect(showCode).not.toContain("ExampleGridControls");
  });

  it("mirrors the live canvas", () => {
    for (const line of [
      'previous: chartReferenceSeriesEntry("Previous 30 days", { dateKey: "previousDate" }),',
      'reach: { label: "Daily reach", color: chartSeriesColor(0), missingLabel: "Not reported yet" },',
      "const missing = (index >= 9 && index <= 11) || index > 23;",
      'seriesKeys={["reach", "previous"]}',
      '<Chart.Legend config={config} keys={["reach", "previous"]} />',
    ]) {
      expect(showCode).toContain(line);
      expect(demoSource).toContain(line);
    }
  });
});
