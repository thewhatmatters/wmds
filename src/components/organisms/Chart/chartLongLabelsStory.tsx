import { typographyClass } from "../../../lib/typography";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Reference — long numbers at the left**. */
const inFull = (value: number) => value.toLocaleString("en-US");
const config = { followers: { label: "Followers", color: "var(--color-primary)" } };

const charts = [
  { title: "Fits the default margin", values: [8_840, 8_846, 8_851, 8_862, 8_870, 8_880], format: inFull },
  { title: "Full numbers", values: [1_204_000, 1_204_300, 1_204_900, 1_205_200, 1_205_700, 1_206_000], format: inFull },
  { title: "Default numbers", values: [10_010, 10_014, 10_021, 10_025, 10_033, 10_040], format: undefined },
  { title: "Default numbers, across 10,000", values: [9_919, 9_950, 9_984, 10_006, 10_031, 10_055], format: undefined },
];

/** Storybook-only — the plot gives up the room its widest left number needs. */
export function LongLeftLabelsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      {charts.map(({ title, values, format }) => (
        <section key={title} aria-label={title} className="flex flex-col gap-3">
          <h2 className={typographyClass("ui-label")}>{title}</h2>
          <Chart.Cartesian
            data={values.map((followers, index) => ({ date: new Date(2026, 6 + index, 1), followers }))}
            config={config}
            yDomain="data"
            yTickFormat={format}
            minHeight={180}
            animate="none"
            aria-label={`Followers per month, ${inFull(values[0]!)} to ${inFull(values[values.length - 1]!)}`}
          />
        </section>
      ))}
    </div>
  );
}
