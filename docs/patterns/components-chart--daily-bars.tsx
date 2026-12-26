// @thewhatmatters/wmds@0.11.14 · Pattern — daily bars
// Storybook: Components/Chart → Pattern — daily bars (?path=/story/components-chart--daily-bars)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import {
  Card,
  Chart,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  type ChartCartesianBarTone,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

const config: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day", { missingLabel: "No numbers yet" }),
  previous: chartReferenceSeriesEntry("Previous 30 days, same day", { dateKey: "previousDate" }),
};

/** Posts per day, by index — the bar's name says how many. */
const postsByDay: Record<number, number> = { 6: 1, 10: 1, 14: 2, 19: 1, 23: 1 };

/** No stored history for the first three days (blank bars); Aug 24 is the best day; the last day is still coming in. */
const data: ChartCartesianPoint[] = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(2026, 7, 5 + index),
  previousDate: new Date(2026, 6, 6 + index),
  reach:
    index < 3 ? null : index === 19 ? 6400 : Math.round(1500 + Math.sin(index / 2.5) * 420 + index * 22),
  previous: Math.round(1150 + Math.cos(index / 3) * 240),
  posts: postsByDay[index] ?? 0,
}));

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function barTone(point: ChartCartesianPoint): ChartCartesianBarTone {
  if (point.date.getTime() === new Date(2026, 7, 24).getTime()) {
    return "emphasis";
  }
  return point.date.getTime() === new Date(2026, 8, 3).getTime() ? "pending" : "default";
}

function pointLabel(point: ChartCartesianPoint): string {
  const day = dayFormat.format(point.date);
  if (typeof point.reach !== "number") {
    return `${day}, no numbers yet`;
  }
  const posts = typeof point.posts === "number" && point.posts > 0 ? `, ${point.posts} ${point.posts === 1 ? "post" : "posts"}` : "";
  const pending = barTone(point) === "pending" ? ", so far" : "";
  return `${day}, ${point.reach.toLocaleString("en-US")} reached${pending}${posts}`;
}

export function DailyBars() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-4xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach per day</h2>} />
      <Card.Body>
        <div className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantInsetXClasses}`}>
          <Chart.Cartesian
            data={data}
            config={config}
            seriesKeys={["reach", "previous"]}
            periodKind="month"
            minHeight={280}
            animate="none"
            verticalGrid={false}
            barTone={barTone}
            pointLabel={pointLabel}
            aria-label="Reach per day, Aug 5 to Sep 3, with the previous 30 days as a dashed line. Best day Aug 24, 6,400 reached."
          />
          <Chart.Legend config={config} keys={["reach", "previous"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
