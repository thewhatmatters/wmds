// @thewhatmatters/wmds@0.11.10 · Pattern — daily bars with post pins
// Storybook: Components/Chart → Pattern — daily bars with post pins (?path=/story/components-chart--daily-bars-with-post-pins)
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
  type ChartCartesianPin,
  type ChartCartesianPinType,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

type Post = { src: string | null; type: ChartCartesianPinType; kind: string; caption: string };

/** Posts by day index, top post first. */
const postsByDay: Record<number, Post[]> = {
  2: [{ src: "/sample/media-dish.svg", type: "image", kind: "Photo", caption: "Tonight's special" }],
  6: [{ src: "/sample/media-patio.svg", type: "video", kind: "Reel", caption: "Patio opening day" }],
  10: [{ src: "/sample/media-room.svg", type: "carousel", kind: "Carousel", caption: "The new dining room" }],
  14: [
    { src: "/sample/post-hero.svg", type: "image", kind: "Photo", caption: "Behind the pass" },
    { src: "/sample/media-dish.svg", type: "image", kind: "Photo", caption: "Tonight's special" },
    { src: "/sample/media-patio.svg", type: "video", kind: "Reel", caption: "Patio opening day" },
  ],
  19: [{ src: "/hero-tiles/focus.svg", type: "video", kind: "Reel", caption: "The reveal you asked for" }],
  23: [{ src: "/sample/missing-post.jpg", type: "video", kind: "Reel", caption: "Prep at 6am" }],
  27: [{ src: null, type: "text", kind: "Text", caption: "We're closed Monday" }],
};

/** The standout day — its bar is ink and its tooltip is the callout. */
const best = 19;
const typical = 2100;

const data: ChartCartesianPoint[] = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(2026, 7, 5 + index),
  previousDate: new Date(2026, 6, 6 + index),
  reach: index === best ? 6400 : Math.round(1500 + Math.sin(index / 2.5) * 420 + index * 22),
  previous: Math.round(1150 + Math.cos(index / 3) * 240),
  day: index,
}));

const config: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day"),
  previous: chartReferenceSeriesEntry("Previous period, same day", { dateKey: "previousDate" }),
};

const numberFormat = new Intl.NumberFormat("en-US");
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const postsOn = (point: ChartCartesianPoint) => postsByDay[point.day as number] ?? [];

function pin(point: ChartCartesianPoint): ChartCartesianPin | null {
  const [top] = postsOn(point);
  return top != null ? { src: top.src, alt: top.caption, count: postsOn(point).length, type: top.type } : null;
}

function barTone(point: ChartCartesianPoint): ChartCartesianBarTone {
  return point.day === best ? "emphasis" : point.day === data.length - 1 ? "pending" : "default";
}

function pointLabel(point: ChartCartesianPoint): string {
  const count = postsOn(point).length;
  const posts = count > 0 ? `, ${count} ${count === 1 ? "post" : "posts"}` : "";
  return `${dayFormat.format(point.date)}, ${numberFormat.format(point.reach as number)} reached${posts}`;
}

function tooltipLines(point: ChartCartesianPoint) {
  const dayPosts = postsOn(point);
  if (dayPosts.length === 0) {
    return null;
  }
  const listed = dayPosts.slice(0, 3).map((post) => `${post.kind}: ${post.caption}`);
  const more = dayPosts.length > 3 ? [`and ${dayPosts.length - 3} more`] : [];
  return {
    start: [...listed, ...more],
    end: point.day === best ? `${((point.reach as number) / typical).toFixed(1)}x typical` : null,
  };
}

export function DailyBarsWithPostPins() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-5xl">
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
            tooltipLines={tooltipLines}
            pin={pin}
            calloutIndex={best}
            aria-label="Reach per day over 30 days, with the previous period as a dashed line. Pins mark the days you posted. Best day Aug 24, 6,400 reached."
          />
          <Chart.Legend config={config} keys={["reach", "previous"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
