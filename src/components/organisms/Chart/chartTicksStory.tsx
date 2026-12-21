import type { ReactNode } from "react";
import {
  Card,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
} from "../../molecules/Card/Card";
import { chartBarSeriesEntry, chartReferenceSeriesEntry, type ChartSeriesConfig } from "../../../lib/chartTheme";
import type { ChartCartesianBarTone } from "./chartCartesianBars";
import type { ChartCartesianPoint } from "./chartCartesianContext";
import type { ChartCartesianPin } from "./chartCartesianPins";
import { typographyClass } from "../../../lib/typography";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Reference — previous period as ticks**. */
const compact = new Intl.NumberFormat("en-US");
/** Axis values as the briefing draws them — "6K". */
const short = new Intl.NumberFormat("en-US", { notation: "compact" });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** The bars' fill — the primary colour at 50%. */
const barColor = "color-mix(in srgb, var(--color-primary) 50%, transparent)";

const dailyConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day", { barFill: "series", color: barColor }),
  previous: chartReferenceSeriesEntry("Previous period", {
    dateKey: "previousDate",
    mark: "tick",
    missingLabel: "Not reported",
  }),
};

const weeklyConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per week", { barFill: "series", color: barColor }),
  previous: chartReferenceSeriesEntry("Previous period", { dateKey: "previousDate", mark: "tick" }),
};

const dailyBest = 19;
const dailyPosts: Record<number, number> = { 2: 1, 6: 1, 10: 1, 14: 3, 19: 1, 23: 1, 27: 1 };

/** 30 days ending Sep 3; the first day has no previous value, the last is still coming in. */
const dailyData: ChartCartesianPoint[] = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(2026, 7, 5 + index),
  previousDate: new Date(2026, 6, 6 + index),
  reach: index === dailyBest ? 6400 : Math.round(1500 + Math.sin(index / 2.5) * 520 + index * 22),
  previous: index === 0 ? null : Math.round(1700 + Math.cos(index / 3) * 600),
  day: index,
}));

const weeklyBest = 7;

/** 13 weeks over 90 days; the last week is still coming in. */
const weeklyData: ChartCartesianPoint[] = Array.from({ length: 13 }, (_, index) => ({
  date: new Date(2026, 5, 8 + index * 7),
  previousDate: new Date(2026, 2, 9 + index * 7),
  reach: index === weeklyBest ? 30700 : Math.round(14000 + Math.sin(index) * 4200 + index * 600),
  previous: Math.round(16500 + Math.cos(index / 2) * 4800),
  week: index,
}));

const dailyTone = (point: ChartCartesianPoint): ChartCartesianBarTone =>
  point.day === dailyBest ? "emphasis" : point.day === 29 ? "pending" : "default";

const weeklyTone = (point: ChartCartesianPoint): ChartCartesianBarTone =>
  point.week === weeklyBest ? "emphasis" : point.week === 12 ? "pending" : "default";

const previousText = (point: ChartCartesianPoint) =>
  typeof point.previous === "number" ? `, previous period ${compact.format(point.previous)}` : "";

function TicksCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="w-full max-w-5xl">
      <Card variant="outlined" bodyTerminal className="w-full">
        <Card.Header start={<h2 className={cardTitleClasses}>{title}</h2>} />
        <Card.Body>
          <div className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantInsetXClasses}`}>
            {children}
          </div>
        </Card.Body>
      </Card>
    </section>
  );
}

export type PreviousTicksDemoProps = {
  /** The standout day's post as an ink callout (`calloutTone="inverse"`) — the briefing's look. */
  inverseCallout?: boolean;
  /** Axis ticks in the mono face (`tickFont="mono"`). */
  monoTicks?: boolean;
};

/** The standout post, as the inverse callout shows it: thumbnail, bold caption, one line. */
function StandoutPost({ point }: { point: ChartCartesianPoint }) {
  return (
    <div className="flex items-center gap-2.5" data-standout-callout="">
      <img src="/sample/media-patio.svg" alt="" className="size-9 shrink-0 rounded-lg object-cover" />
      <div className="flex min-w-0 flex-col">
        <p className={`${typographyClass("ui-label")} font-semibold`}>Five breakfast tacos under $4</p>
        <p className={`${typographyClass("caption")} tabular-nums`}>
          Reel · {dayFormat.format(point.date)} · {compact.format(point.reach as number)} reached, 3× typical
        </p>
      </div>
    </div>
  );
}

/** Storybook-only — 30 daily bars and 13 weekly bars, the previous period as a tick on each bar. */
export function PreviousTicksDemo({ inverseCallout = false, monoTicks = false }: PreviousTicksDemoProps) {
  const tickFont = monoTicks ? "mono" : undefined;
  const yTickFormat = monoTicks ? (value: number) => short.format(value) : undefined;
  const pin = (point: ChartCartesianPoint): ChartCartesianPin | null => {
    const count = dailyPosts[point.day as number];
    return count != null ? { src: "/sample/media-dish.svg", alt: "", count, type: "image" } : null;
  };
  return (
    <div className="flex w-full flex-col gap-6">
      <TicksCard title="Reach per day">
        <Chart.Cartesian
          data={dailyData}
          config={dailyConfig}
          seriesKeys={["reach", "previous"]}
          periodKind="month"
          minHeight={280}
          animate="none"
          verticalGrid={false}
          barTone={dailyTone}
          barRadius={3}
          pin={pin}
          tickFont={tickFont}
          yTickFormat={yTickFormat}
          calloutIndex={inverseCallout ? dailyBest : undefined}
          calloutContent={inverseCallout ? (point) => <StandoutPost point={point} /> : undefined}
          calloutTone={inverseCallout ? "inverse" : undefined}
          pointLabel={(point) => {
            const count = dailyPosts[point.day as number] ?? 0;
            const posts = count > 0 ? `, ${count} ${count === 1 ? "post" : "posts"}` : "";
            return `${dayFormat.format(point.date)}, ${compact.format(point.reach as number)} reached${previousText(point)}${posts}`;
          }}
          aria-label="Reach per day over 30 days, with the previous period as a tick on each bar. Best day Aug 24, 6,400 reached."
        />
        <Chart.Legend config={dailyConfig} keys={["reach", "previous"]} />
      </TicksCard>
      <TicksCard title="Reach per week">
        <Chart.Cartesian
          data={weeklyData}
          config={weeklyConfig}
          seriesKeys={["reach", "previous"]}
          periodKind="quarter"
          minHeight={240}
          animate="none"
          verticalGrid={false}
          xTickFormat={(date) => dayFormat.format(date)}
          tickFont={tickFont}
          yTickFormat={yTickFormat}
          barTone={weeklyTone}
          barRadius={3}
          pointLabel={(point) =>
            `Week of ${dayFormat.format(point.date)}, ${compact.format(point.reach as number)} reached${previousText(point)}`
          }
          aria-label="Reach per week over 90 days, with the previous period as a tick on each bar. Best week Jul 27, 30,700."
        />
        <Chart.Legend config={weeklyConfig} keys={["reach", "previous"]} />
      </TicksCard>
    </div>
  );
}

const phoneConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day", { barFill: "series", color: barColor }),
};

/** Storybook-only — **Reference — bars without axes**: the phone card, `axes="none"`, the standout post under it. */
export function BarsWithoutAxesDemo() {
  const best = dailyData[dailyBest]!;
  return (
    <section aria-label="Reach per day" className="w-full max-w-sm">
      <Card variant="outlined" padding="md" className="w-full">
        <div className="flex flex-col gap-3">
          <Chart.Cartesian
            data={dailyData}
            config={phoneConfig}
            seriesKeys={["reach"]}
            periodKind="month"
            minHeight={150}
            animate="none"
            axes="none"
            barGap={3}
            barRadius={2}
            barTone={(point) => (point.day === dailyBest ? "emphasis" : "default")}
            pointLabel={(point) => `${dayFormat.format(point.date)}, ${compact.format(point.reach as number)} reached`}
            aria-label="Reach per day over 30 days. Best day Aug 24, 6,400 reached, 3 times typical."
          />
          <div className="flex items-center gap-3">
            <img src="/sample/media-patio.svg" alt="" className="size-10 shrink-0 rounded-lg object-cover" />
            <div className="flex min-w-0 flex-col">
              <p className={`${typographyClass("ui-label")} font-semibold`}>Breakfast tacos under $4</p>
              <p className={`${typographyClass("caption")} tabular-nums`}>
                {dayFormat.format(best.date)} · {compact.format(best.reach as number)} reached, 3× typical
              </p>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
