import {
  Card,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
} from "../../molecules/Card/Card";
import {
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  chartSeriesColor,
  type ChartSeriesConfig,
} from "../../../lib/chartTheme";
import { typographyClass } from "../../../lib/typography";
import type { ChartCartesianPoint } from "./chartCartesianContext";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Pattern — bars per post** and **Pattern — rate per post**; Show code mirrors it. */
type Post = { postedAt: Date; type: string; caption: string; reach: number; interactions: number };

const posts: Post[] = [
  { postedAt: new Date(2026, 6, 2), type: "Reel", caption: "Morning light on the new studio", reach: 9800, interactions: 610 },
  { postedAt: new Date(2026, 6, 9), type: "Photo", caption: "Three things we learned from", reach: 11200, interactions: 540 },
  { postedAt: new Date(2026, 6, 14), type: "Carousel", caption: "Before and after: the kitchen", reach: 14600, interactions: 1020 },
  { postedAt: new Date(2026, 6, 20), type: "Reel", caption: "A day with the install crew", reach: 21400, interactions: 1480 },
  { postedAt: new Date(2026, 6, 27), type: "Photo", caption: "Our favourite tile this season", reach: 8300, interactions: 390 },
  { postedAt: new Date(2026, 7, 3), type: "Carousel", caption: "How we plan a small bathroom", reach: 12900, interactions: 880 },
  { postedAt: new Date(2026, 7, 10), type: "Reel", caption: "Timelapse: one wall, one day", reach: 10400, interactions: 700 },
  { postedAt: new Date(2026, 7, 14), type: "Photo", caption: "Meet Ana, our new designer", reach: 7600, interactions: 520 },
  { postedAt: new Date(2026, 7, 21), type: "Carousel", caption: "Five questions to ask a builder", reach: 13800, interactions: 760 },
  { postedAt: new Date(2026, 7, 26), type: "Reel", caption: "The reveal you asked for", reach: 18900, interactions: 1310 },
  { postedAt: new Date(2026, 7, 31), type: "Photo", caption: "Samples on the table", reach: 9100, interactions: 450 },
  { postedAt: new Date(2026, 8, 3), type: "Carousel", caption: "What a week of rain taught us", reach: 11900, interactions: 690 },
];

/** One slot per post, oldest first: the x position is the slot, the post's own date rides along as `postedAt`. */
const data: ChartCartesianPoint[] = posts.map((post, index) => ({
  date: new Date(2026, 0, 1 + index),
  postedAt: post.postedAt,
  post: index,
  reach: post.reach,
  rate: (post.interactions / post.reach) * 100,
}));

const sortedReach = posts.map((post) => post.reach).sort((a, b) => a - b);
const typical = (sortedReach[5]! + sortedReach[6]!) / 2;
const pooledRate =
  (posts.reduce((sum, post) => sum + post.interactions, 0) / posts.reduce((sum, post) => sum + post.reach, 0)) * 100;

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const percent = (value: number) => `${value.toFixed(1)}%`;

const postAt = (point: ChartCartesianPoint) => posts[point.post as number]!;
const postedAt = (point: ChartCartesianPoint) => dayFormat.format(postAt(point).postedAt);
const slotDate = (date: Date) => dayFormat.format(posts[data.findIndex((point) => point.date.getTime() === date.getTime())]!.postedAt);

const reachConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per post", { barFill: "series", color: chartSeriesColor(0) }),
  typical: chartReferenceSeriesEntry(`Typical (median), ${compact.format(typical)}`, {
    extendToEdges: true,
    valueFormat: (value) => compact.format(value),
  }),
};

export function PostReachBarsDemo() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-4xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach per post</h2>} />
      <Card.Body>
        <div className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantInsetXClasses}`}>
          <Chart.Cartesian
            data={data.map((point) => ({ ...point, typical }))}
            config={reachConfig}
            seriesKeys={["reach", "typical"]}
            minHeight={280}
            animate="none"
            verticalGrid={false}
            barMaxWidth={48}
            barGap={2}
            xTickFormat={slotDate}
            tooltipLabel={postedAt}
            tooltipLines={(point) => ({
              start: [postAt(point).type, postAt(point).caption],
              end: `${(postAt(point).reach / typical).toFixed(1)}x typical`,
            })}
            aria-label={`Reach for each of 12 posts, Jul 2 to Sep 3. Typical (median) ${compact.format(typical)}.`}
          />
          <Chart.Legend config={reachConfig} keys={["reach", "typical"]} />
        </div>
      </Card.Body>
    </Card>
  );
}

const rateConfig: ChartSeriesConfig = {
  rate: chartBarSeriesEntry("Engagement rate per post", {
    barFill: "series",
    color: chartSeriesColor(0),
    valueFormat: percent,
  }),
  pooled: chartReferenceSeriesEntry(`All 12 posts together, ${percent(pooledRate)}`, {
    extendToEdges: true,
    valueFormat: percent,
  }),
};

export function PostRateBarsDemo() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-4xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Engagement rate per post</h2>} />
      <Card.Body>
        <div className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantInsetXClasses}`}>
          <Chart.Cartesian
            data={data.map((point) => ({ ...point, pooled: pooledRate }))}
            config={rateConfig}
            seriesKeys={["rate", "pooled"]}
            minHeight={280}
            animate="none"
            verticalGrid={false}
            barMaxWidth={48}
            barGap={2}
            yTickFormat={(value) => `${value}%`}
            xTickFormat={slotDate}
            tooltipLabel={postedAt}
            tooltipLines={(point) => ({
              start: [postAt(point).type, postAt(point).caption],
              end: [
                `${postAt(point).interactions.toLocaleString("en-US")} interactions`,
                `${postAt(point).reach.toLocaleString("en-US")} reach`,
              ],
            })}
            aria-label={`Engagement rate for each of 12 posts, Jul 2 to Sep 3. All 12 posts together ${percent(pooledRate)}.`}
          />
          <Chart.Legend config={rateConfig} keys={["rate", "pooled"]} />
        </div>
      </Card.Body>
    </Card>
  );
}

/**
 * Storybook-only — **Reference — bar max width**: 1, 2, 12 and 120 bars at `barMaxWidth={48}` `barGap={2}`. One and two
 * posts sit in a row padded with empty slots on both sides, so they stay centred in the plot; `xTickValues` lists the
 * posts only, so an empty slot draws no label. The median is on the posts only and `extendToEdges` runs it across the
 * plot; `noData={false}` keeps the empty slots unhatched.
 */
function maxWidthData(count: number, pad: number): ChartCartesianPoint[] {
  return Array.from({ length: count + pad * 2 }, (_, index) => {
    const post = index - pad;
    const real = post >= 0 && post < count;
    return {
      date: new Date(2026, 0, 1 + index),
      reach: real ? Math.round(9000 + Math.sin(post * 1.3) * 3500 + (post % 7) * 600) : null,
      typical: real ? 10000 : null,
    };
  });
}

const maxWidthConfig: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per post", { barFill: "series", color: chartSeriesColor(0) }),
  typical: chartReferenceSeriesEntry("Typical (median), 10K", { extendToEdges: true }),
};

export const barMaxWidthCases = [
  { count: 1, pad: 3 },
  { count: 2, pad: 2 },
  { count: 12, pad: 0 },
  { count: 120, pad: 0 },
] as const;

export function BarMaxWidthReference() {
  return (
    <div className="grid w-full max-w-4xl gap-6">
      {barMaxWidthCases.map(({ count, pad }) => {
        const rows = maxWidthData(count, pad);
        const postDates = rows.filter((row) => row.reach != null).map((row) => row.date);
        return (
          <figure key={count} className="m-0 flex flex-col gap-2" data-bar-count={count}>
            <figcaption className={`${typographyClass("caption")} text-muted`}>
              {count === 1 ? "1 post" : `${count} posts`}
              {pad > 0 ? `, ${pad} empty slots each side` : ""}
            </figcaption>
            <Chart.Cartesian
              data={rows}
              config={maxWidthConfig}
              seriesKeys={["reach", "typical"]}
              minHeight={180}
              animate="none"
              verticalGrid={false}
              noData={false}
              barMaxWidth={48}
              barGap={2}
              xTickValues={count > 2 ? undefined : postDates}
              xTickFormat={(date) => `#${rows.findIndex((row) => row.date.getTime() === date.getTime()) - pad + 1}`}
              pointLabel={(point) =>
                typeof point.reach === "number" ? `${point.reach.toLocaleString("en-US")} reached` : "Empty slot"
              }
              aria-label={`Reach for ${count === 1 ? "1 post" : `${count} posts`}`}
            />
          </figure>
        );
      })}
    </div>
  );
}
