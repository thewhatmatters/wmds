import { Card, cardLayoutBodyOccupantInsetXClasses, cardLayoutBodyOccupantPadYClasses, cardLayoutBodyOccupantWellClasses, cardTitleClasses } from "../../molecules/Card/Card";
import { chartSeriesColor, type ChartSeriesConfig } from "../../../lib/chartTheme";
import type { ChartCartesianPoint } from "./chartCartesianContext";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Pattern — daily counts with missing days**; Show code mirrors it. */

/** The last day the source has reported; later days are still pending. */
export const dailyCountsReportedThrough = new Date(2026, 11, 12);

/** Small whole-number counts: a two-day outage (Dec 5–6) and two days not reported yet (Dec 13–14). */
export const dailyCountsData: ChartCartesianPoint[] = [3, 5, 2, 4, null, null, 6, 3, 1, 4, 5, 2, null, null].map(
  (newFollowers, index) => ({ date: new Date(2026, 11, 1 + index), newFollowers }),
);

export const dailyCountsConfig: ChartSeriesConfig = {
  newFollowers: {
    label: "New followers",
    color: chartSeriesColor(0),
    missingLabel: (point) => (point.date > dailyCountsReportedThrough ? "Not reported yet" : "No data"),
  },
};

export function DailyCountsDemo() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-3xl">
      <Card.Header start={<h2 className={cardTitleClasses}>New followers per day</h2>} />
      <Card.Body>
        <div
          className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`}
        >
          <Chart.Cartesian
            data={dailyCountsData}
            config={dailyCountsConfig}
            seriesKeys={["newFollowers"]}
            periodKind="month"
            curve="linear"
            noData={{ ranges: [{ start: new Date(2026, 11, 5), end: new Date(2026, 11, 6) }] }}
            minHeight={240}
            animate="none"
            aria-label="New followers per day, Dec 1 to Dec 14. No data for Dec 5 and Dec 6; Dec 13 and Dec 14 are not reported yet."
          />
        </div>
      </Card.Body>
    </Card>
  );
}
