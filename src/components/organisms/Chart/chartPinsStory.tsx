import {
  Card,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
} from "../../molecules/Card/Card";
import {
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  type ChartSeriesConfig,
} from "../../../lib/chartTheme";
import type { ChartCartesianBarTone } from "./chartCartesianBars";
import type { ChartCartesianPoint } from "./chartCartesianContext";
import type { ChartCartesianPin, ChartCartesianPinType } from "./chartCartesianPins";
import { typographyClass } from "../../../lib/typography";
import { Chart } from "./Chart";

/** Storybook-only — live canvas for **Pattern — daily bars with post pins** and its references; Show code mirrors it. */
type Post = { src: string | null; type: ChartCartesianPinType; kind: string; caption: string };

const dish: Post = { src: "/sample/media-dish.svg", type: "image", kind: "Photo", caption: "Tonight's special" };
const patio: Post = { src: "/sample/media-patio.svg", type: "video", kind: "Reel", caption: "Patio opening day" };
const room: Post = { src: "/sample/media-room.svg", type: "carousel", kind: "Carousel", caption: "The new dining room" };
const hero: Post = { src: "/sample/post-hero.svg", type: "image", kind: "Photo", caption: "Behind the pass" };
const reveal: Post = { src: "/hero-tiles/focus.svg", type: "video", kind: "Reel", caption: "The reveal you asked for" };
/** A picture that fails to load — the pin shows the Reel glyph on a grey square. */
const broken: Post = { src: "/sample/missing-post.jpg", type: "video", kind: "Reel", caption: "Prep at 6am" };
const note: Post = { src: null, type: "text", kind: "Text", caption: "We're closed Monday" };

const typical = 2100;
const compact = new Intl.NumberFormat("en-US");
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** `days` of daily reach ending Sep 3; `posts` by day index (top post first); `best` is the standout day. */
function buildDays(days: number, posts: Record<number, Post[]>, best: number): ChartCartesianPoint[] {
  return Array.from({ length: days }, (_, index) => ({
    date: new Date(2026, 8, 4 - days + index),
    previousDate: new Date(2026, 7, 5 - days + index),
    reach: index === best ? 6400 : Math.round(1500 + Math.sin(index / 2.5) * 420 + index * 22),
    previous: Math.round(1150 + Math.cos(index / 3) * 240),
    posts: posts[index]?.length ?? 0,
    day: index,
  }));
}

const config: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day"),
  previous: chartReferenceSeriesEntry("Previous period, same day", { dateKey: "previousDate" }),
};

export type PostPinsDemoProps = {
  /** 30 (default) or 7 days. */
  days?: 30 | 7;
  /** The standout day's index — its bar is ink and its tooltip is the callout. */
  best?: number;
  /** The day whose tooltip is the callout — default `best`. */
  callout?: number;
  /** Chart width below which there is no callout (default the chart's 640). */
  calloutMinWidth?: number;
  /** The callout shows its own content (thumbnail, caption, one line) in place of the tooltip. */
  customCallout?: boolean;
  /** A fixed y range — a scale shared with another chart. */
  yDomain?: [number, number];
  minHeight?: number;
  title?: string;
  className?: string;
};

const posts30: Record<number, Post[]> = {
  2: [dish],
  6: [patio],
  10: [room],
  14: [hero, dish, patio],
  19: [reveal],
  23: [broken],
  27: [note],
};

const posts7: Record<number, Post[]> = { 0: [dish], 2: [hero, room, patio], 3: [reveal], 5: [broken] };

export function PostPinsDemo({
  days = 30,
  best = days === 30 ? 19 : 3,
  callout = best,
  calloutMinWidth,
  yDomain,
  customCallout = false,
  minHeight = 280,
  title = "Reach per day",
  className = "w-full max-w-5xl",
}: PostPinsDemoProps) {
  const postsByDay = days === 30 ? { ...posts30, [best]: posts30[best] ?? [reveal] } : posts7;
  const data = buildDays(days, postsByDay, best);
  const postsOn = (point: ChartCartesianPoint) => postsByDay[point.day as number] ?? [];

  const pin = (point: ChartCartesianPoint): ChartCartesianPin | null => {
    const [top] = postsOn(point);
    return top != null ? { src: top.src, alt: top.caption, count: postsOn(point).length, type: top.type } : null;
  };

  const barTone = (point: ChartCartesianPoint): ChartCartesianBarTone =>
    point.day === best ? "emphasis" : point.day === days - 1 ? "pending" : "default";

  const pointLabel = (point: ChartCartesianPoint) => {
    const count = postsOn(point).length;
    const postsText = count > 0 ? `, ${count} ${count === 1 ? "post" : "posts"}` : "";
    return `${dayFormat.format(point.date)}, ${compact.format(point.reach as number)} reached${postsText}`;
  };

  const tooltipLines = (point: ChartCartesianPoint) => {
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
  };

  const calloutContent = (point: ChartCartesianPoint) => {
    const [top] = postsOn(point);
    if (top == null) {
      return null;
    }
    return (
      <div className="flex w-56 items-start gap-2.5" data-standout-callout="">
        {top.src != null ? (
          <img src={top.src} alt="" className="size-10 shrink-0 rounded-md object-cover" />
        ) : null}
        <div className="flex min-w-0 flex-col">
          <p className={`${typographyClass("ui-label")} text-fg`}>{top.caption}</p>
          <p className={`${typographyClass("caption")} text-muted`}>
            {compact.format(point.reach as number)} reached, {((point.reach as number) / typical).toFixed(1)}x typical
          </p>
        </div>
      </div>
    );
  };

  return (
    <Card variant="outlined" bodyTerminal className={className}>
      <Card.Header start={<h2 className={cardTitleClasses}>{title}</h2>} />
      <Card.Body>
        <div className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantInsetXClasses}`}>
          <Chart.Cartesian
            data={data}
            config={config}
            seriesKeys={["reach", "previous"]}
            periodKind="month"
            minHeight={minHeight}
            yDomain={yDomain}
            animate="none"
            verticalGrid={false}
            barTone={barTone}
            pointLabel={pointLabel}
            tooltipLines={tooltipLines}
            pin={pin}
            calloutIndex={callout}
            calloutMinWidth={calloutMinWidth}
            calloutContent={customCallout ? calloutContent : undefined}
            aria-label={`Reach per day over ${days} days, with the previous period as a dashed line. Pins mark the days you posted. Best day ${dayFormat.format(data[best]!.date)}, 6,400 reached.`}
          />
          <Chart.Legend config={config} keys={["reach", "previous"]} />
        </div>
      </Card.Body>
    </Card>
  );
}

/** Storybook-only — **Reference — callout near the edges**: the standout day first, last, and on a narrow chart. */
export function CalloutEdgesReference() {
  const charts: PostPinsDemoProps[] = [
    { best: 1, title: "Standout day near the start" },
    { best: 28, title: "Standout day near the end" },
  ];
  const narrow: PostPinsDemoProps[] = [
    {
      days: 7,
      calloutMinWidth: 0,
      yDomain: [0, 20000],
      minHeight: 360,
      title: "No room beside it: above the bar",
      className: "w-full",
    },
    { days: 7, calloutMinWidth: 0, title: "No room beside or above: no callout", className: "w-full" },
  ];
  // Each card in its own named section, so their headers are not page banners.
  return (
    <div className="flex w-full flex-col gap-6">
      {charts.map((props) => (
        <section key={props.title} aria-label={props.title} className="w-full max-w-5xl">
          <PostPinsDemo {...props} className="w-full" />
        </section>
      ))}
      <div className="flex flex-wrap gap-6">
        {narrow.map((props) => (
          <section key={props.title} aria-label={props.title} className="w-full max-w-[26rem]" data-narrow-chart="">
            <PostPinsDemo {...props} />
          </section>
        ))}
      </div>
    </div>
  );
}

/** Storybook-only — **Reference — weekly bars with dot pins**: 13 weeks over 90 days, `pinMode="dot"` at any width. */
const weeklyConfig: ChartSeriesConfig = { reach: chartBarSeriesEntry("Daily reach added up") };

/** Posts per week, by index (the top post's picture is never drawn as a dot). */
const weeklyPosts: Record<number, Post[]> = { 1: [dish], 3: [patio, room], 4: [hero], 7: [reveal, dish, room], 8: [patio], 11: [broken], 12: [note] };

const weeklyData: ChartCartesianPoint[] = Array.from({ length: 13 }, (_, index) => ({
  date: new Date(2026, 5, 8 + index * 7),
  reach: index === 7 ? 30700 : Math.round(14000 + Math.sin(index) * 4200 + index * 600),
  week: index,
}));

export function WeeklyPinsDemo() {
  const postsIn = (point: ChartCartesianPoint) => weeklyPosts[point.week as number] ?? [];
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-5xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach per week</h2>} />
      <Card.Body>
        <div className={`flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantInsetXClasses}`}>
          <Chart.Cartesian
            data={weeklyData}
            config={weeklyConfig}
            periodKind="quarter"
            minHeight={240}
            animate="none"
            verticalGrid={false}
            xTickFormat={(date) => dayFormat.format(date)}
            barTone={(point) => (point.week === 7 ? "emphasis" : point.week === 12 ? "pending" : "default")}
            pointLabel={(point) => {
              const count = postsIn(point).length;
              const posts = count > 0 ? `, ${count} ${count === 1 ? "post" : "posts"}` : "";
              return `Week of ${dayFormat.format(point.date)}, ${compact.format(point.reach as number)} daily reach added up${posts}`;
            }}
            pin={(point) => {
              const [top] = postsIn(point);
              return top != null ? { src: top.src, alt: top.caption, count: postsIn(point).length, type: top.type } : null;
            }}
            pinMode="dot"
            aria-label="Reach per week over 90 days. Pins mark the weeks you posted. Best week Jul 27, 30,700."
          />
          <Chart.Legend config={weeklyConfig} />
        </div>
      </Card.Body>
    </Card>
  );
}
