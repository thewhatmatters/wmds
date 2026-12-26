// @thewhatmatters/wmds@0.11.15 · Pattern — bars per post
// Storybook: Components/Chart → Pattern — bars per post (?path=/story/components-chart--post-reach-bars)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import {
  Card,
  Chart,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  chartSeriesColor,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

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
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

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

export function PostReachBars() {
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
