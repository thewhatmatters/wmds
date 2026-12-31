import { typographyClass } from "../../../lib/typography";
import { chartReferenceSeriesEntry, type ChartSeriesConfig } from "../../../lib/chartTheme";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Reference — small numbers at the left**. */
const posts: ChartSeriesConfig = { posts: { label: "Posts", color: "var(--color-primary)" } };

const charts: { title: string; values: number[]; typical?: number; format?: (value: number) => string }[] = [
  { title: "Whole numbers up to 1", values: [0, 1, 0, 1, 1, 0] },
  { title: "Whole numbers up to 3", values: [1, 2, 0, 3, 1, 2] },
  { title: "Whole numbers up to 5", values: [1, 2, 5, 3, 1, 4] },
  { title: "Values with decimals", values: [0.31, 0.42, 0.38, 0.67, 0.74, 0.92] },
  { title: "Whole numbers beside an average of 0.7", values: [0, 1, 0, 1, 1, 1], typical: 0.7 },
  { title: "The app's own format", values: [0, 1, 0, 1, 1, 0], format: (value) => `${value} posts` },
];

/** Storybook-only — which small numbers get a label at the left, and where the lines stand. */
export function SmallLeftNumbersDemo() {
  return (
    <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-2">
      {charts.map(({ title, values, typical, format }) => (
        <section key={title} aria-label={title} className="flex min-w-0 flex-col gap-3">
          <h2 className={typographyClass("ui-label")}>{title}</h2>
          <Chart.Cartesian
            data={values.map((count, index) => ({ date: new Date(2026, 6, 1 + index), posts: count, typical }))}
            config={typical == null ? posts : { ...posts, typical: chartReferenceSeriesEntry("Average") }}
            curve="linear"
            yTickFormat={format}
            minHeight={180}
            animate="none"
            aria-label={`Posts per day, Jul 1 to Jul 6: ${values.join(", ")}`}
          />
        </section>
      ))}
    </div>
  );
}
