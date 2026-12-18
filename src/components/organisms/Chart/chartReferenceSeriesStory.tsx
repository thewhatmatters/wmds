import { Card, cardLayoutBodyOccupantInsetXClasses, cardLayoutBodyOccupantPadYClasses, cardLayoutBodyOccupantWellClasses, cardTitleClasses } from "../../molecules/Card/Card";
import {
  chartReferenceSeriesEntry,
  chartSeriesColor,
  type ChartSeriesConfig,
} from "../../../lib/chartTheme";
import type { ChartCartesianPoint } from "./chartCartesianContext";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Pattern — compare to previous period**; Show code mirrors it. */
const config: ChartSeriesConfig = {
  reach: { label: "Daily reach", color: chartSeriesColor(0), missingLabel: "Not reported yet" },
  previous: chartReferenceSeriesEntry("Previous 30 days", { dateKey: "previousDate" }),
};

/** Three missing days (index 9–11) and no reach after index 23; the previous period runs the full width. */
export const referenceSeriesData: ChartCartesianPoint[] = Array.from({ length: 30 }, (_, index) => {
  const missing = (index >= 9 && index <= 11) || index > 23;
  return {
    date: new Date(2026, 10, 18 + index),
    previousDate: new Date(2026, 9, 19 + index),
    reach: missing ? null : Math.round(1240 + Math.sin(index / 3) * 260 + index * 18),
    previous: Math.round(1080 + Math.cos(index / 4) * 180 + index * 6),
  };
});

export function CompareToPreviousPeriodDemo() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-3xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach over 30 days</h2>} />
      <Card.Body>
        <div
          className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`}
        >
          <Chart.Cartesian
            data={referenceSeriesData}
            config={config}
            seriesKeys={["reach", "previous"]}
            periodKind="month"
            minHeight={240}
            animate="none"
            aria-label="Daily reach over the last 30 days, with the previous 30 days as a dashed reference line. Reach is missing for Nov 27 to Nov 29 and not reported yet after Dec 11."
          />
          <Chart.Legend config={config} keys={["reach", "previous"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
