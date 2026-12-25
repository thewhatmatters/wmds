// @thewhatmatters/wmds@0.11.10 · Pattern — rate per post
// Storybook: Components/Chart → Pattern — rate per post (?path=/story/components-chart--post-rate-bars)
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

const pooledRate =
  (posts.reduce((sum, post) => sum + post.interactions, 0) / posts.reduce((sum, post) => sum + post.reach, 0)) * 100;

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const percent = (value: number) => `${value.toFixed(1)}%`;

const postAt = (point: ChartCartesianPoint) => posts[point.post as number]!;
const postedAt = (point: ChartCartesianPoint) => dayFormat.format(postAt(point).postedAt);
const slotDate = (date: Date) => dayFormat.format(posts[data.findIndex((point) => point.date.getTime() === date.getTime())]!.postedAt);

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

export function PostRateBars() {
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
