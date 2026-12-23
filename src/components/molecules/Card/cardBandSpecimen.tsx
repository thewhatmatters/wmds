import { useState } from "react";
import { BarChart3, LayoutGrid } from "lucide-react";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../atoms/Table/Table";
import { Chart } from "../../organisms/Chart/Chart";
import type { ChartCartesianBarTone } from "../../organisms/Chart/chartCartesianBars";
import type { ChartCartesianPoint } from "../../organisms/Chart/chartCartesianContext";
import type { ChartCartesianPin } from "../../organisms/Chart/chartCartesianPins";
import {
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  type ChartSeriesConfig,
} from "../../../lib/chartTheme";
import { SegmentedControl } from "../SegmentedControl/SegmentedControl";
import { Stat } from "../Stat/Stat";
import { Card, type CardGroupColumns } from "./Card";

/**
 * Storybook-only live canvases for **Pattern — header band chart card** and **Pattern — header band table card**.
 * Their Show code in `Card.stories.tsx` is the literal mirror of these two components.
 */

export type ReachDay = {
  date: Date;
  previousDate: Date;
  reach: number | null;
  previous: number | null;
  post: ChartCartesianPin | null;
};

export type RankedPost = {
  id: string;
  title: string;
  posted: Date;
  reach: number;
  saves: number;
  shares: number;
};

const chartConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day"),
  previous: chartReferenceSeriesEntry("Previous 30 days", {
    dateKey: "previousDate",
    mark: "tick",
  }),
};

const pinsKey: ChartSeriesConfig = {
  pins: chartBarSeriesEntry("Pins mark posts", {
    barFill: "series",
    color: "var(--color-border-emphasized)",
  }),
};

const count = new Intl.NumberFormat("en-US");
const short = new Intl.NumberFormat("en-US", { notation: "compact" });
const day = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

export function ReachPerDayCard({
  days,
  range,
  title = "Reach per day",
  meta,
}: {
  days: ReachDay[];
  range: string;
  title?: string;
  /** Tests only: a range line in the band, to check the `meta` layout. A band card's range goes in `info`. */
  meta?: string;
}) {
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
    const reach =
      typeof point.reach === "number"
        ? count.format(point.reach)
        : "not reported";
    return `${day.format(point.date)}: reach ${reach}${post != null ? `, post: ${post.alt}` : ""}`;
  };

  return (
    <Card variant="band">
      <Card.Header
        title={title}
        info={`${range}. Reach is each day's count, added up. A tick marks the same day in the previous 30 days.`}
        meta={meta}
        aside={view === "chart" ? <Chart.Legend config={legendConfig} /> : null}
        end={
          <SegmentedControl
            aria-label="View"
            size="sm"
            value={view}
            onValueChange={setView}
          >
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
                  <TableCell align="end">
                    {entry.reach != null
                      ? count.format(entry.reach)
                      : "Not reported"}
                  </TableCell>
                  <TableCell align="end">
                    {entry.previous != null
                      ? count.format(entry.previous)
                      : "Not reported"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card.Inset>
      )}
    </Card>
  );
}

export function TopPostsCard({
  posts,
  total,
  range = "Nov 22 to Dec 21",
  title = "Posts that did the work",
  meta,
}: {
  posts: RankedPost[];
  total: number;
  range?: string;
  title?: string;
  /** Tests only: a range line in the band, to check the `meta` layout. A band card's range goes in `info`. */
  meta?: string;
}) {
  return (
    <Card variant="band">
      <Card.Header
        title={title}
        info={`${range}. The ${total} posts with the most reach, ranked by reach.`}
        meta={meta}
      />
      <Card.Inset padding="none" className="@container">
        <Table
          aria-label="Posts that did the work"
          inset
          className="scroll-fade-x [--scroll-fade-size:min(12%,40px,calc(31.25vw-80px))]"
        >
          <TableHeader tone="muted">
            <TableRow>
              <TableHead>Post</TableHead>
              <TableHead className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)] md:w-30">
                Posted
              </TableHead>
              <TableHead
                align="end"
                className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)] md:w-27.5"
              >
                Reach
              </TableHead>
              <TableHead align="end" className="md:w-27.5">
                Saves
              </TableHead>
              <TableHead align="end" className="md:w-27.5">
                Shares
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell>
                  <span className="line-clamp-3 max-w-[calc(55vw-4rem)] @max-[19rem]:text-wrap md:line-clamp-none md:max-w-none">
                    {post.title}
                  </span>
                </TableCell>
                <TableCell className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)]">
                  {day.format(post.posted)}
                </TableCell>
                <TableCell
                  align="end"
                  className="px-[clamp(0.5rem,calc(6.25vw-12px),0.75rem)]"
                >
                  {count.format(post.reach)}
                </TableCell>
                <TableCell align="end">{count.format(post.saves)}</TableCell>
                <TableCell align="end">{count.format(post.shares)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card.Inset>
    </Card>
  );
}

/** Reference only (not a pattern): PitchKit's stat tiles above the plot inside the one inset. */
export function ReachCardWithStats({
  days,
  range,
}: {
  days: ReachDay[];
  range: string;
}) {
  const points: ChartCartesianPoint[] = days.map((entry) => ({
    date: entry.date,
    previousDate: entry.previousDate,
    reach: entry.reach,
    previous: entry.previous,
  }));
  const total = days.reduce((sum, entry) => sum + (entry.reach ?? 0), 0);
  const previous = days.reduce((sum, entry) => sum + (entry.previous ?? 0), 0);
  return (
    <Card variant="band">
      <Card.Header
        title="Reach"
        info={`${range}. Accounts reached, added up over the range.`}
        aside={<Chart.Legend config={chartConfig} />}
      />
      <Card.Inset>
        <div className="flex flex-col gap-5">
          <Stat.Group columns={3}>
            <Stat
              size="md"
              label="Reach"
              value={count.format(total)}
              context={`vs ${count.format(previous)}`}
            />
            <Stat size="md" label="Best day" value="9,400" detail="Dec 14" />
            <Stat
              size="md"
              label="Posts"
              value="12"
              detail="3 reels, 9 photos"
            />
          </Stat.Group>
          <Chart.Cartesian
            data={points}
            config={chartConfig}
            minHeight={220}
            tickFont="mono"
            aria-label="Reach per day"
          />
        </div>
      </Card.Inset>
    </Card>
  );
}

const reachSeries = [
  3700, 3600, 3700, 3800, 3900, 3900, 3200, 3200, 3200, 3300, 3400, 3400, 3400,
  3500, 3500, 3600, 3600, 3700, 3700, 3700, 3800, 3800, 9400, 3900, 3300, 3300,
  3300, 3200, 3300, 3400,
];

const postDays: Record<number, ChartCartesianPin> = {
  2: {
    src: "/sample/media-dish.svg",
    alt: "Tonight's special: green chile stew",
    count: 1,
    type: "image",
  },
  7: {
    src: "/sample/media-room.svg",
    alt: "The only salsa verde you need this winter",
    count: 1,
    type: "carousel",
  },
  14: {
    src: "/sample/media-patio.svg",
    alt: "Patio opening day at Suerte",
    count: 1,
    type: "video",
  },
  22: {
    src: "/sample/post-hero.svg",
    alt: "Five breakfast tacos under $4, made in one pan",
    count: 2,
    type: "video",
  },
  26: {
    src: "/sample/media-light.svg",
    alt: "Sunday market haul, $30 budget",
    count: 1,
    type: "image",
  },
};

/** 30 days, Nov 22 to Dec 21 2026; the best day is Dec 14. */
export const reachDays: ReachDay[] = reachSeries.map((reach, index) => ({
  date: new Date(2026, 10, 22 + index),
  previousDate: new Date(2026, 9, 23 + index),
  reach,
  previous: Math.round(3300 + Math.cos(index / 3) * 400),
  post: postDays[index] ?? null,
}));

/** The same days with no posts: the legend drops "Pins mark posts". */
export const reachDaysWithoutPosts: ReachDay[] = reachDays.map((entry) => ({
  ...entry,
  post: null,
}));

export const rankedPosts: RankedPost[] = [
  {
    id: "tacos",
    title: "Five breakfast tacos under $4, made in one pan",
    posted: new Date(2026, 11, 15),
    reach: 8400,
    saves: 312,
    shares: 96,
  },
  {
    id: "patio",
    title: "Patio opening day at Suerte",
    posted: new Date(2026, 11, 6),
    reach: 4120,
    saves: 141,
    shares: 38,
  },
  {
    id: "salsa",
    title: "The only salsa verde you need this winter",
    posted: new Date(2026, 10, 29),
    reach: 3870,
    saves: 205,
    shares: 51,
  },
  {
    id: "stew",
    title: "Tonight's special: green chile stew",
    posted: new Date(2026, 11, 11),
    reach: 3260,
    saves: 88,
    shares: 19,
  },
  {
    id: "market",
    title: "Sunday market haul, $30 budget",
    posted: new Date(2026, 10, 24),
    reach: 2940,
    saves: 117,
    shares: 27,
  },
];

export interface InsightCard {
  title: string;
  info: string;
  range: string;
  label: string;
  value: string;
  detail: string;
}

export const insightCards: InsightCard[] = [
  {
    title: "Followers",
    info: "Accounts following you at the end of the range.",
    range: "Nov 22 to Dec 21",
    label: "Followers",
    value: "12,480",
    detail: "312 new",
  },
  {
    title: "Accounts reached",
    info: "Accounts that saw at least one post.",
    range: "Nov 22 to Dec 21",
    label: "Accounts reached",
    value: "48,200",
    detail: "Up 18% on the month before",
  },
  {
    title: "Saves and shares",
    info: "Saves and shares on the posts that went out in this range, added together.",
    range: "Nov 22 to Dec 21",
    label: "Saves and shares",
    value: "1,964",
    detail: "Down 4% on the month before",
  },
];

/** Band cards in a **Card.Group**: the bands in a row share the tallest band's height. */
export function InsightCardRow({
  cards = insightCards,
  columns,
}: {
  cards?: InsightCard[];
  columns?: CardGroupColumns;
}) {
  return (
    <Card.Group columns={columns}>
      {cards.map((card) => (
        <Card key={card.title} variant="band">
          <Card.Header title={card.title} info={`${card.range}. ${card.info}`} />
          <Card.Inset>
            <Stat
              variant="plain"
              size="md"
              label={card.label}
              value={card.value}
              detail={card.detail}
            />
          </Card.Inset>
        </Card>
      ))}
    </Card.Group>
  );
}
