// @thewhatmatters/wmds@0.11.13 · Pattern — posting activity
// Storybook: Components/Chart → Pattern — posting activity (?path=/story/components-chart--posting-activity)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Card, Chart, cardTitleClasses, type ChartCalendarHeatmapDay, type ChartCalendarHeatmapWeek } from "@thewhatmatters/wmds";

export interface PostingActivityProps {
  /** Posts per day, YYYY-MM-DD, bucketed in the creator's time zone. */
  days: ChartCalendarHeatmapDay[];
  /** A year ago (desktop) and six months ago (phone), and the last day. */
  start: string;
  phoneStart: string;
  end: string;
}

const shortDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
const posts = (count: number) => `${count} ${count === 1 ? "post" : "posts"}`;

export function PostingActivity({ days, start, phoneStart, end }: PostingActivityProps) {
  const [week, setWeek] = useState<ChartCalendarHeatmapWeek | null>(null);
  const total = days.reduce((sum, day) => sum + day.value, 0);

  return (
    <Card variant="outlined" padding="md" className="w-full max-w-4xl">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className={cardTitleClasses}>{posts(total)} in the last year</h2>
          <p className="type-supporting text-muted">About {Math.round(total / 52)} a week · from Instagram</p>
        </div>
        <Chart.CalendarHeatmap
          aria-label="Posts per day in the last year"
          days={days}
          start={start}
          phoneStart={phoneStart}
          end={end}
          locale="en-US"
          dayLabel={(day) => `${posts(day.value)} on ${shortDate(day.date)}`}
          levelLabels={["No posts", "1 post a day", "2 posts a day", "3 posts a day", "4 or more a day"]}
          weekLabel={(item) => `Week of ${shortDate(item.start)}`}
          weekTotalLabel={(item) => posts(item.total)}
          labels={{ tableWeek: "Week", tableTotal: "Posts" }}
          selectedWeek={week?.start ?? null}
          onWeekSelect={setWeek}
        />
        <p className="type-supporting text-muted" aria-live="polite">
          {week ? `Week of ${shortDate(week.start)} · ${posts(week.total)}` : "Tap or press a day to see its week"}
        </p>
      </div>
    </Card>
  );
}
