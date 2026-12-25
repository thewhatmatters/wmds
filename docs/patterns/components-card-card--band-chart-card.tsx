// @thewhatmatters/wmds@0.11.11 · Pattern — header band chart card
// Storybook: Components/Card/Card → Pattern — header band chart card (?path=/story/components-card-card--band-chart-card)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { BarChart3, LayoutGrid } from "lucide-react";
import {
  ButtonIcon,
  Card,
  Chart,
  SegmentedControl,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  type ChartCartesianBarTone,
  type ChartCartesianPin,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

export type ReachDay = {
  date: Date;
  previousDate: Date;
  reach: number | null;
  previous: number | null;
  post: ChartCartesianPin | null;
};

const chartConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day"),
  previous: chartReferenceSeriesEntry("Previous 30 days", { dateKey: "previousDate", mark: "tick" }),
};

const pinsKey: ChartSeriesConfig = {
  pins: chartBarSeriesEntry("Pins mark posts", { barFill: "series", color: "var(--color-border-emphasized)" }),
};

const count = new Intl.NumberFormat("en-US");
const short = new Intl.NumberFormat("en-US", { notation: "compact" });
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

export function ReachPerDayCard({ days, range }: { days: ReachDay[]; range: string }) {
  const [view, setView] = useState("chart");
  const points: ChartCartesianPoint[] = days.map((entry, index) => ({
    date: entry.date,
    previousDate: entry.previousDate,
    reach: entry.reach,
    previous: entry.previous,
    index,
  }));
  const best = Math.max(...days.map((entry) => entry.reach ?? 0));
  const hasPins = days.some((entry) => entry.post != null);
  const legendConfig = hasPins ? { ...chartConfig, ...pinsKey } : chartConfig;
  const dayAt = (point: ChartCartesianPoint) => days[Number(point.index)];
  const barTone = (point: ChartCartesianPoint): ChartCartesianBarTone =>
    point.reach === best ? "emphasis" : "default";
  const pointLabel = (point: ChartCartesianPoint) => {
    const post = dayAt(point)?.post;
    const reach = typeof point.reach === "number" ? count.format(point.reach) : "not reported";
    return `${day.format(point.date)}: reach ${reach}${post != null ? `, post: ${post.alt}` : ""}`;
  };

  return (
    <Card variant="band">
      <Card.Header
        title="Reach per day"
        info={`${range}. Reach is each day's count, added up. A tick marks the same day in the previous 30 days.`}
        aside={view === "chart" ? <Chart.Legend config={legendConfig} /> : null}
        end={
          <SegmentedControl aria-label="View" size="sm" value={view} onValueChange={setView}>
            <SegmentedControl.Item
              value="chart"
              start={
                <ButtonIcon size="xs">
                  <BarChart3 strokeWidth={2} />
                </ButtonIcon>
              }
            >
              Chart
            </SegmentedControl.Item>
            <SegmentedControl.Item
              value="table"
              start={
                <ButtonIcon size="xs">
                  <LayoutGrid strokeWidth={2} />
                </ButtonIcon>
              }
            >
              Table
            </SegmentedControl.Item>
          </SegmentedControl>
        }
      />
      {view === "chart" ? (
        <Card.Inset>
          <Chart.Cartesian
            data={points}
            config={chartConfig}
            minHeight={260}
            tickFont="mono"
            yTickFormat={(value) => short.format(value)}
            barTone={barTone}
            pointLabel={pointLabel}
            pin={(point) => dayAt(point)?.post ?? null}
            aria-label="Reach per day"
          />
        </Card.Inset>
      ) : (
        <Card.Inset padding="none">
          <Table aria-label="Reach per day" inset>
            <TableHeader tone="muted">
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead align="end">Reach</TableHead>
                <TableHead align="end">Previous 30 days</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map((entry) => (
                <TableRow key={entry.date.toISOString()}>
                  <TableCell>{day.format(entry.date)}</TableCell>
                  <TableCell align="end">{entry.reach != null ? count.format(entry.reach) : "Not reported"}</TableCell>
                  <TableCell align="end">{entry.previous != null ? count.format(entry.previous) : "Not reported"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card.Inset>
      )}
    </Card>
  );
}
