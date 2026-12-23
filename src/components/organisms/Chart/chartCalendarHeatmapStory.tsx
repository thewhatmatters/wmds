import { useState } from "react";
import { Card, cardTitleClasses } from "../../molecules/Card/Card";
import { typographyClass } from "../../../lib/typography";
import { Chart } from "./Chart";
import type { ChartCalendarHeatmapDay, ChartCalendarHeatmapWeek } from "./chartCalendarHeatmapModel";

/** Storybook-only — live canvas for **Pattern — posting activity**; Show code mirrors it. */

const DAY = 86_400_000;
const lastDay = Date.UTC(2026, 11, 19);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** A year of posts per day, seeded so the picture is the same every run: busier mid-week, a quiet August fortnight. */
export const postingActivityDays: ChartCalendarHeatmapDay[] = (() => {
  let seed = 7;
  const random = () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
  const days: ChartCalendarHeatmapDay[] = [];
  for (let offset = 364; offset >= 0; offset -= 1) {
    const time = lastDay - offset * DAY;
    const date = new Date(time);
    const weekday = date.getUTCDay();
    const quiet = date.getUTCMonth() === 7 && date.getUTCDate() >= 3 && date.getUTCDate() <= 16;
    const roll = random() + (weekday >= 2 && weekday <= 4 ? 0.25 : 0) - (quiet ? 0.9 : 0);
    const value = roll < 0.45 ? 0 : roll < 0.75 ? 1 : roll < 0.95 ? 2 : roll < 1.1 ? 3 : 4 + Math.floor(random() * 2);
    days.push({ date: iso(time), value });
  }
  return days;
})();

export const postingActivityStart = iso(lastDay - 364 * DAY);
export const postingActivityPhoneStart = iso(lastDay - 181 * DAY);
export const postingActivityEnd = iso(lastDay);

const shortDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
const posts = (count: number) => `${count} ${count === 1 ? "post" : "posts"}`;

export function PostingActivityDemo({ tone, legendStart }: { tone?: "neutral" | "primary"; legendStart?: string } = {}) {
  const [week, setWeek] = useState<ChartCalendarHeatmapWeek | null>(null);
  const total = postingActivityDays.reduce((sum, day) => sum + day.value, 0);
  return (
    <Card variant="outlined" padding="md" className="w-full max-w-4xl">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className={cardTitleClasses}>{posts(total)} in the last year</h2>
          <p className={typographyClass("caption")}>About {Math.round(total / 52)} a week · from Instagram</p>
        </div>
        <Chart.CalendarHeatmap
          aria-label="Posts per day in the last year"
          tone={tone}
          days={postingActivityDays}
          start={postingActivityStart}
          phoneStart={postingActivityPhoneStart}
          end={postingActivityEnd}
          locale="en-US"
          dayLabel={(day) => `${posts(day.value)} on ${shortDate(day.date)}`}
          levelLabels={["No posts", "1 post a day", "2 posts a day", "3 posts a day", "4 or more a day"]}
          weekLabel={(item) => `Week of ${shortDate(item.start)}`}
          weekTotalLabel={(item) => posts(item.total)}
          legendStart={legendStart}
          labels={{ tableWeek: "Week", tableTotal: "Posts" }}
          selectedWeek={week?.start ?? null}
          onWeekSelect={setWeek}
        />
        <p className={typographyClass("caption")} aria-live="polite">
          {week ? `Week of ${shortDate(week.start)} · ${posts(week.total)}` : "Tap or press a day to see its week"}
        </p>
      </div>
    </Card>
  );
}
