import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { Skeleton } from "../../atoms/Skeleton/Skeleton";
import { Chip } from "../../molecules/Chip/Chip";
import { ChipFilterGroup } from "../../molecules/Chip/ChipFilterGroup";
import { Card, cardLayoutBodyOccupantInsetXClasses, cardLayoutBodyOccupantPadYClasses, cardLayoutBodyOccupantWellClasses, cardTitleClasses } from "../../molecules/Card/Card";
import { Stat } from "../../molecules/Stat/Stat";
import { Select, type SelectOption } from "../../molecules/Select/Select";
import { typographyClass } from "../../../lib/typography";
import {
  chartBarSeriesEntry,
  chartPeriodKindFromValue,
  chartSeriesColor,
  chartSeriesConfigFromKeys,
  chartSeriesConfigFromTone,
  chartTooltipItemsFromConfig,
  type ChartSeriesConfig,
} from "../../../lib/chartTheme";
import {
  buildCartesianSeriesWithLeadingGap,
  buildOccupancyAreaSeries,
  occupancyAreaSeriesForSelectValue,
} from "../../../lib/chartSampleData";
import { backgroundPatternDotGridClasses } from "../../../lib/backgroundPatterns";
import { cn } from "../../../lib/cn";
import { withStoryCopySource } from "../../../lib/storyCopySource";
import { lockedViewportGlobals } from "../../../lib/viewports";
import {
  Chart,
  chartFormatPercent,
  chartKpiHeroRowClasses,
  chartKpiHeroValueClasses,
  chartKpiTrendLabelClasses,
  chartKpiTrendRowClasses,
  chartKpiTrendValueClasses,
} from "./Chart";
import {
  chartCartesianWireframeClasses,
  chartTooltipCrosshairClasses,
} from "./chartStyles";
import {
  chartCardBodyStateArgType,
  chartCardBodyStateControlsParameters,
  chartCardBodyStateHints,
  chartCardBodyStateLabels,
  chartCardBodyStates,
  initialChartCardBodyState,
  type ChartCardBodyState,
} from "./chartCardBodyStateStory";
import { DailyBarsDemo, WeeklyBarsDemo } from "./chartBarsStory";
import { BarMaxWidthReference, PostRateBarsDemo, PostReachBarsDemo } from "./chartPostBarsStory";
import { CalloutEdgesReference, PostPinsDemo, WeeklyPinsDemo } from "./chartPinsStory";
import { BarsWithoutAxesDemo, PreviousTicksDemo } from "./chartTicksStory";
import { LongLeftLabelsDemo } from "./chartLongLabelsStory";
import { SmallLeftNumbersDemo } from "./chartSmallNumbersStory";
import { CompareToPreviousPeriodDemo } from "./chartReferenceSeriesStory";
import { DailyCountsDemo, dailyCountsData } from "./chartDailyCountsStory";
import { PostingActivityDemo } from "./chartCalendarHeatmapStory";

const kpiMetaClasses = `${typographyClass("caption")} text-muted`;

const occupancyPeriodOptions: SelectOption[] = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "year", label: "This year" },
];

const occupancySeriesConfig = chartSeriesConfigFromKeys([
  { key: "occupied", label: "Occupied units" },
  { key: "available", label: "Available units" },
]);

const occupancyAreaSource = buildOccupancyAreaSeries(365);
const occupancyAreaData = occupancyAreaSeriesForSelectValue(occupancyAreaSource, "month");

const occupancyTooltipValues = { occupied: 144, available: 56 };

const occupiedToneConfig = chartSeriesConfigFromTone("occupied", "Occupied units", "primary");
const reachToneConfig = chartSeriesConfigFromTone("reach", "Reach", "primary");
const reachLeadingGapData = buildCartesianSeriesWithLeadingGap();
const reachInteriorGapData = buildCartesianSeriesWithLeadingGap({ gapDays: 0 }).map((point, index) =>
  index >= 10 && index <= 18 ? { ...point, reach: null } : point,
);
const reachMultiSeriesGapData = reachLeadingGapData.map((point) => ({
  ...point,
  typical: 4220,
}));
const reachMultiSeriesConfig = chartSeriesConfigFromKeys([
  { key: "typical", label: "Typical reach" },
  { key: "reach", label: "Daily reach" },
]);

const audienceCompositionConfig = chartSeriesConfigFromKeys([
  { key: "women", label: "Women" },
  { key: "men", label: "Men" },
  { key: "unspecified", label: "Not specified" },
]);

const postReachDistribution = [
  { id: "post-1", label: "#1", value: 48200 },
  { id: "post-2", label: "#2", value: 41600 },
  { id: "post-3", label: "#3", value: 38900 },
  { id: "post-4", label: "#4", value: 35100 },
  { id: "post-5", label: "#5", value: 33700 },
  { id: "post-6", label: "#6", value: 30900 },
];

const heatmapRows = [
  { key: "morning", label: "Morning" },
  { key: "midday", label: "Midday" },
  { key: "evening", label: "Evening" },
];

const heatmapColumns = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
  (label) => ({ key: label.toLowerCase(), label }),
);

const heatmapValues = [
  [18, 24, 31, 27, 38, 52, 46],
  [34, 42, 39, 48, 55, 62, 58],
  [44, 51, 47, 64, 72, 81, 76],
];

const heatmapCells = heatmapRows.flatMap((row, rowIndex) =>
  heatmapColumns.map((column, columnIndex) => ({
    rowKey: row.key,
    columnKey: column.key,
    value: heatmapValues[rowIndex]![columnIndex]!,
  })),
);

function ChartCardBodyStateToolbar({
  bodyState,
  onBodyStateChange,
  resolvedHint,
}: {
  bodyState: ChartCardBodyState;
  onBodyStateChange: (state: ChartCardBodyState) => void;
  resolvedHint?: string;
}) {
  const hint =
    bodyState === "resolved" && resolvedHint != null ? resolvedHint : chartCardBodyStateHints[bodyState];

  return (
    <div className="flex max-w-lg flex-col gap-1.5">
      <ChipFilterGroup
        selectionMode="single"
        aria-label="Preview card body state"
        value={bodyState}
        onValueChange={(value) => onBodyStateChange(value as ChartCardBodyState)}
        className="self-start"
      >
        {chartCardBodyStates.map((state) => (
          <Chip key={state} value={state} size="xs">
            {chartCardBodyStateLabels[state]}
          </Chip>
        ))}
      </ChipFilterGroup>
      <span className={kpiMetaClasses}>{hint}</span>
    </div>
  );
}

function ChartCardBodyStatePreview({
  bodyState,
  onBodyStateChange,
  resolvedHint,
  children,
}: {
  bodyState: ChartCardBodyState;
  onBodyStateChange: (state: ChartCardBodyState) => void;
  resolvedHint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <ChartCardBodyStateToolbar
        bodyState={bodyState}
        onBodyStateChange={onBodyStateChange}
        resolvedHint={resolvedHint}
      />
      {children}
    </div>
  );
}

/** Docs + Canvas body-state — React state only (no Storybook preview hooks). */
function useChartCardBodyStateFromArgs(args: { bodyState?: ChartCardBodyState }) {
  const [bodyState, setBodyState] = useState<ChartCardBodyState>(() => initialChartCardBodyState(args));
  const [enterGeneration, setEnterGeneration] = useState(0);
  const previousBodyStateRef = useRef<ChartCardBodyState>(initialChartCardBodyState(args));

  useEffect(() => {
    if (args.bodyState == null) {
      return;
    }
    const next = args.bodyState as ChartCardBodyState;
    if (next === previousBodyStateRef.current) {
      return;
    }
    previousBodyStateRef.current = next;
    setBodyState(next);
    if (next === "resolved") {
      setEnterGeneration((generation) => generation + 1);
    }
  }, [args.bodyState]);

  const setBodyStateWithReplay = (state: ChartCardBodyState) => {
    previousBodyStateRef.current = state;
    setBodyState(state);
    if (state === "resolved") {
      setEnterGeneration((generation) => generation + 1);
    }
  };

  return {
    bodyState,
    enterGeneration,
    setBodyState: setBodyStateWithReplay,
  };
}

/** `bodyState` drives the Card pattern stories; it is a story arg, not a Chart prop. */
type ChartStoryArgs = ComponentProps<typeof Chart> & { bodyState?: ChartCardBodyState };

const meta = {
  title: "Components/Chart",
  component: Chart,
  tags: ["autodocs"],
  argTypes: {
    bodyState: {
      ...chartCardBodyStateArgType,
      table: { disable: true },
    },
  },
  args: {
    bodyState: "resolved",
  },
  parameters: {
    wmdsLayout: "padded",
    controls: {
      exclude: ["bodyState"],
    },
    docs: {
      source: {
        disable: true,
      },
      description: {
        component: `
## Usage

Dashboard visualizations on **visx v4** — WMDS owns the **shell**; patterns own **marks**. Not every chart uses x/y axes.

| Plot family | Pattern | Axes |
|-------------|---------|------|
| **Capacity meter** | \`Chart.SegmentedBar\` — \`value\` / \`max\`, \`fill="velocity"\` \\| \`semantic\`. CSS ticks until the host is measured | No |
| **Progress ring** | \`Chart.SegmentedRing\` — segmented radial meter, center figure, tabular **Chart.Legend** | No |
| **Ranked breakdown** | \`Chart.RankedBars\` — ordered labeled values such as audience country / age | No |
| **Unit composition** | \`Chart.UnitGrid\` — exact part-to-whole units, typically 100 | Yes |
| **Distribution strip** | \`Chart.DistributionStrip\` — independent entity values + reference | Yes |
| **Heatmap** | \`Chart.Heatmap\` — row × column intensity matrix | Yes |
| **Calendar heatmap** | \`Chart.CalendarHeatmap\` — one square per day, weeks as columns, five stepped shades, month labels, a legend and a table of weeks | Yes |
| **Cartesian** | \`Chart.Cartesian\` + \`Chart.Cartesian.Area\` — daily / multi-series history | Yes |

**Tooltip + legend** — **ADR-0015**. Hover Cartesian plots, UnitGrid cells, DistributionStrip marks, or Heatmap cells for the shared tooltip, a solid panel. **Chart.Legend** uses the same \`ChartSeriesConfig\` / \`chartSeriesColor\` palette (**ADR-0013**). **SegmentedBar** has no tooltip.

**Card pattern stories** — use the state chips above each Card preview, or **Controls → Body state** (Docs and Canvas), to toggle initial skeleton, retrieving, and resolved.

## Anatomy

\`\`\`
Chart.Frame          — responsive width, segment height var, no axes assumed
└── Chart.SegmentedBar — capacity meter only (\`role="meter"\`); not for daily history
\`\`\`

Card.Header / Footer usually carry KPI copy; the chart mark sits in **Card.Body**.

## Best practices

- **Do** wrap marks in \`Chart.Frame\` — set \`segmentHeight\` when the default tick height is wrong.
- **Do** pair scalar charts with hero KPI + inline mono trend (\`chartKpiTrend*\` classes) — not **Badge**.
- **Do** use \`chartFormatPercent(value, max)\` for headline percent copy.
- **Do** pass \`label\` when \`role="meter"\` needs more context than a percent.
- **Do** use \`Chart.SegmentedBar\` only for **capacity** — snapshot fill (\`value\` / \`max\`). Daily history → **Chart.Cartesian** + **Chart.Cartesian.Area** (ADR-0015).
- **Do** use \`Chart.SegmentedRing\` for a radial capacity meter (channels total, weekly goal). Pair a breakdown with \`Chart.Legend variant="tabular"\`. \`unavailable\` replaces the center when the source is unwired — do not draw a zero. Values above \`max\` clamp the arc and mark overflow. For one big gauge stepping through figures, use \`size="fluid"\` (fills its container, square) with \`animate="always"\` (sweeps from the last value to the next).
- **Do** render \`Chart.SegmentedBar\` from the server. It draws CSS ticks before it has a width, then the measured SVG.
- **Do** use \`Chart.RankedBars\` for ordered percentage comparisons; sort the data before passing it.
- **Do** use \`Chart.UnitGrid\` only for honest part-to-whole composition, \`Chart.DistributionStrip\` for one metric across peers, and \`Chart.Heatmap\` when both axes are categorical.
- **Do** use \`fill="velocity"\` for occupancy-style capacity bars; \`fill="semantic"\` for RAG utilization meters (red → orange → yellow → green).
- **Do** use **Chart.Loading** in **Card.Body** while chart data fetches — keep **Card.Header** mounted; swap the well for **Chart.Cartesian** when resolved (default \`animate="initial"\` fades the plot in once).
- **Do** use **Skeleton** (**Components/Skeleton**) for initial page/card skeleton screens — mirror layout, then swap for **Chart.Loading** or live marks.
- **Don't** use \`Chart.SegmentedBar\` for per-day or per-week strips — ticks are not calendar buckets.
- **Do** use **Chart.Cartesian** hairline defaults — 1.5px stroke, light area fill, solid horizontal grid + dashed vertical columns at x-axis ticks; y-axis numbers short from 10,000 with just enough decimals to differ, or \`yTickFormat\` (full numbers fit too: the plot makes room); pass \`verticalGrid={false}\` only when columns add noise.
- **Do** fit the axis to a level that never nears 0 (followers) with \`yDomain=\"data\"\` (or fixed \`[min, max]\`); totals keep the default \`\"zero\"\`. Label monthly points with \`xTickFormat\` and put a tick on every point with \`xTickValues\` so the last month shows.
- **Do** pass \`null\` (not \`0\`) for missing Cartesian points — the series breaks and a hatched **No data** band covers the x-run (**Pattern — Cartesian no-data gaps**, ADR-0027).
- **Don't** use in-series gaps when nothing in the window is plottable — that is a Card.Body empty Pattern (Insights **State — insufficient reach data**), not a full-plot hatch.
- **Don't** use gaps for fetch chrome — **Skeleton** / **Chart.Loading**.
- **Don't** put axis assumptions in \`Chart.Frame\` — use \`Chart.Cartesian\` for time series (ADR-0015).
        `.trim(),
      },
    },
  },
} satisfies Meta<ChartStoryArgs>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<ChartStoryArgs>;

const occupancyHistoryWellClasses = `flex flex-col gap-3 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`;

const occupancyKpiWellClasses = `flex flex-col gap-2 ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`;

const occupancyCardHeaderSkeleton = {
  start: <Skeleton width={148} height={18} radius="inner" index={0} />,
  end: <Skeleton width={144} height={28} radius="full" index={1} />,
} as const;

function OccupancyHistoryCardPattern({
  bodyState,
  period,
  onPeriodChange,
  chartEnterKey,
}: {
  bodyState: ChartCardBodyState;
  period: string;
  onPeriodChange: (value: string) => void;
  chartEnterKey: number;
}) {
  const periodKind = chartPeriodKindFromValue(period);
  const chartData = useMemo(
    () => occupancyAreaSeriesForSelectValue(occupancyAreaSource, period),
    [period],
  );

  if (bodyState === "skeleton") {
    return (
      <Card
        shape="rounded"
        bodyTerminal
        className="max-w-lg"
        aria-busy="true"
        aria-label="Loading occupancy history"
      >
        <Card.Header {...occupancyCardHeaderSkeleton} />
        <Card.Body>
          <div className={occupancyHistoryWellClasses}>
            <Skeleton width="100%" height={220} radius="element" index={2} />
            <div className="flex flex-wrap gap-4">
              <Skeleton width={112} height={12} radius="inner" index={3} />
              <Skeleton width={96} height={12} radius="inner" index={4} />
            </div>
          </div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card shape="rounded" bodyTerminal className="max-w-lg">
      <Card.Header
        start={<h2 className={cardTitleClasses}>Occupancy history</h2>}
        end={
          <Select
            aria-label="Reporting period"
            size="sm"
            options={occupancyPeriodOptions}
            value={period}
            onValueChange={onPeriodChange}
            className="w-36"
          />
        }
      />
      <Card.Body>
        <div className={occupancyHistoryWellClasses}>
          {bodyState === "retrieving" ? (
            <Chart.Loading minHeight={220} />
          ) : (
            <>
              <Chart.Cartesian
                key={`${chartEnterKey}-${period}`}
                data={chartData}
                config={occupancySeriesConfig}
                periodKind={periodKind}
                minHeight={220}
                animate="initial"
                aria-label="Occupied and available units over the selected period"
              />
              <Chart.Legend config={occupancySeriesConfig} />
            </>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}

function OccupancyKpiCardPattern({
  bodyState,
  period,
  onPeriodChange,
  barEnterKey,
}: {
  bodyState: ChartCardBodyState;
  period: string;
  onPeriodChange: (value: string) => void;
  barEnterKey: number;
}) {
  const occupied = 144;
  const total = 200;

  if (bodyState === "skeleton") {
    return (
      <Card
        shape="rounded"
        className="max-w-lg"
        aria-busy="true"
        aria-label="Loading occupancy score"
      >
        <Card.Header {...occupancyCardHeaderSkeleton} />
        <Card.Body>
          <div className={occupancyKpiWellClasses}>
            <Skeleton width={160} height={40} radius="inner" index={2} />
            <Skeleton width="100%" height={32} radius="element" index={3} />
          </div>
        </Card.Body>
        <Card.Footer>
          <Skeleton width={160} height={14} radius="inner" index={4} />
          <Skeleton width={112} height={28} radius="full" index={5} />
        </Card.Footer>
      </Card>
    );
  }

  return (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={<h2 className={cardTitleClasses}>Occupancy score</h2>}
        end={
          <Select
            aria-label="Reporting period"
            size="sm"
            options={occupancyPeriodOptions}
            value={period}
            onValueChange={onPeriodChange}
            className="w-36"
          />
        }
      />
      <Card.Body>
        <div className={occupancyKpiWellClasses}>
          {bodyState === "retrieving" ? (
            <Chart.Loading minHeight={120} />
          ) : (
            <>
              <div className={chartKpiHeroRowClasses}>
                <span className={chartKpiHeroValueClasses}>{chartFormatPercent(occupied, total)}</span>
                <div className={chartKpiTrendRowClasses}>
                  <span className={`${chartKpiTrendValueClasses} text-success`}>+4.2%</span>
                  <span className={chartKpiTrendLabelClasses}>From last month</span>
                </div>
              </div>
              <Chart.Frame>
                <Chart.SegmentedBar
                  key={barEnterKey}
                  value={occupied}
                  max={total}
                  tone="primary"
                  fill="velocity"
                  animate="initial"
                />
              </Chart.Frame>
            </>
          )}
        </div>
      </Card.Body>
      <Card.Footer>
        <span className={kpiMetaClasses}>Occupied units: {occupied}/{total}</span>
        <Button role="secondary" size="sm">
          View breakdown
        </Button>
      </Card.Footer>
    </Card>
  );
}

export const TooltipContentReference: Story = {
  name: "Reference — tooltip content",
  parameters: {
    docs: {
      description: {
        story:
          "Static **Chart.Tooltip.Content** — shadcn Chart parity on WMDS popover tokens. Header label + indicator + series name + tabular value. Wired to visx on **Chart.Area** (ADR-0015).",
      },
    },
  },
  render: () => (
    <div className="flex max-w-md flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className={kpiMetaClasses}>Single series</span>
        <Chart.Tooltip.Content
          label="Apr 12, 2026"
          items={[
            {
              key: "occupied",
              label: "Occupied units",
              value: "144",
              color: occupancySeriesConfig.occupied.color,
            },
          ]}
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className={kpiMetaClasses}>Multi series</span>
        <Chart.Tooltip.Content
          label="Apr 12, 2026"
          items={chartTooltipItemsFromConfig(occupancySeriesConfig, occupancyTooltipValues)}
        />
      </div>
    </div>
  ),
};

export const TooltipIndicatorsReference: Story = {
  name: "Reference — tooltip indicators",
  parameters: {
    docs: {
      description: {
        story: "Indicator variants — `dot` (default), `line`, `dashed` — shadcn `ChartTooltipContent` parity.",
      },
    },
  },
  render: () => (
    <div className="flex flex-wrap gap-6">
      {(["dot", "line", "dashed"] as const).map((indicator) => (
        <div key={indicator} className="flex flex-col gap-2">
          <span className={kpiMetaClasses}>{indicator}</span>
          <Chart.Tooltip.Content
            label="Apr 12, 2026"
            indicator={indicator}
            items={chartTooltipItemsFromConfig(occupancySeriesConfig, occupancyTooltipValues)}
          />
        </div>
      ))}
    </div>
  ),
};

export const LegendReference: Story = {
  name: "Reference — legend",
  parameters: {
    docs: {
      description: {
        story:
          "**Chart.Legend** — same `ChartSeriesConfig` as tooltip rows. Typical placement: **Card.Body** below the plot.",
      },
    },
  },
  render: () => <Chart.Legend config={occupancySeriesConfig} />,
};

export const RankedAudienceBreakdown: Story = {
  name: "Pattern — ranked audience breakdown",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Ordered percentage rows for audience fit. Each row exposes meter semantics; labels and formatted values remain visible without relying on the fill alone. Use `animate=\"initial\"` for a one-time staggered bar reveal after loading.",
        },
      },
    },
    `
import { Chart } from "@thewhatmatters/wmds";

<Chart.RankedBars
  aria-label="Top audience countries"
  items={[
    { label: "United States", value: 42 },
    { label: "United Kingdom", value: 18 },
    { label: "Canada", value: 11 },
    { label: "Australia", value: 8 },
  ]}
  animate="initial"
/>
    `,
  ),
  render: () => (
    <Chart.RankedBars
      className="max-w-sm"
      aria-label="Top audience countries"
      items={[
        { label: "United States", value: 42 },
        { label: "United Kingdom", value: 18 },
        { label: "Canada", value: 11 },
        { label: "Australia", value: 8 },
      ]}
      animate="initial"
    />
  ),
};

export const UnitGridComposition: Story = {
  name: "Pattern — 100-unit composition",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Exact part-to-whole composition. Each square represents one unit; hover a cell for its category total and the other categories recede. Use when the supplied categories share one denominator and approximately sum to 100.",
        },
      },
    },
    `
import { Chart, chartSeriesConfigFromKeys } from "@thewhatmatters/wmds";

const config = chartSeriesConfigFromKeys([
  { key: "women", label: "Women" },
  { key: "men", label: "Men" },
  { key: "unspecified", label: "Not specified" },
]);

<Chart.UnitGrid
  aria-label="Audience gender: 68% women, 30% men, 2% not specified"
  config={config}
  parts={[
    { key: "women", value: 68 },
    { key: "men", value: 30 },
    { key: "unspecified", value: 2 },
  ]}
  minHeight={240}
/>
    `,
  ),
  render: () => (
    <Chart.UnitGrid
      className="max-w-sm"
      aria-label="Audience gender: 68% women, 30% men, 2% not specified"
      config={audienceCompositionConfig}
      parts={[
        { key: "women", value: 68 },
        { key: "men", value: 30 },
        { key: "unspecified", value: 2 },
      ]}
      minHeight={240}
    />
  ),
};

export const PostReachDistribution: Story = {
  name: "Pattern — distribution strip",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "One metric across peer entities, with an optional truthful reference. Hover a mark for its exact value. This specimen shows six recent posts against the creator's typical reach.",
        },
      },
    },
    `
import { Chart } from "@thewhatmatters/wmds";

export function PostReachDistribution({ posts }: { posts: { id: string; reach: number }[] }) {
  return (
    <Chart.DistributionStrip
      aria-label="Reach distribution for six recent posts"
      items={posts.map((post, index) => ({
        id: post.id,
        label: \`#\${index + 1}\`,
        value: post.reach,
      }))}
      metricLabel="Reach"
      reference={{ value: 9300, label: "Typical 9.3K" }}
      minHeight={240}
    />
  );
}
    `,
  ),
  render: () => (
    <Chart.DistributionStrip
      className="max-w-2xl"
      aria-label="Reach distribution for six recent posts"
      items={postReachDistribution}
      metricLabel="Reach"
      reference={{ value: 9300, label: "Typical 9.3K" }}
      minHeight={240}
    />
  ),
};

export const AudienceActivityHeatmap: Story = {
  name: "Pattern — matrix heatmap",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Categorical row × column intensity. Hover a cell for its row, column, and exact value. The values here are illustrative posting-window data; do not infer this matrix from PitchKit's current Graph response.",
        },
      },
    },
    `
import { Chart, type ChartHeatmapAxisItem, type ChartHeatmapCell } from "@thewhatmatters/wmds";

export function AudienceActivityHeatmap({
  rows,
  columns,
  cells,
}: {
  rows: ChartHeatmapAxisItem[];
  columns: ChartHeatmapAxisItem[];
  cells: ChartHeatmapCell[];
}) {
  return (
    <Chart.Heatmap
      aria-label="Illustrative audience activity by day and time"
      rows={rows}
      columns={columns}
      cells={cells}
      metricLabel="Activity"
      minHeight={240}
    />
  );
}
    `,
  ),
  render: () => (
    <Chart.Heatmap
      className="max-w-2xl"
      aria-label="Illustrative audience activity by day and time"
      rows={heatmapRows}
      columns={heatmapColumns}
      cells={heatmapCells}
      metricLabel="Activity"
      minHeight={240}
    />
  ),
};

export const ExplorationEdgeStates: Story = {
  name: "Reference — exploration edge states",
  parameters: {
    docs: {
      description: {
        story:
          "Empty inputs render explicit regions. Identical distribution values receive a padded numeric domain so coincident marks remain valid rather than collapsing the scale.",
      },
    },
  },
  render: () => (
    <div className="grid max-w-2xl gap-6">
      <Chart.UnitGrid aria-label="Empty composition" config={{}} parts={[]} />
      <Chart.DistributionStrip
        aria-label="Identical peer values"
        items={[
          { id: "a", label: "A", value: 42000 },
          { id: "b", label: "B", value: 42000 },
        ]}
      />
      <Chart.Heatmap aria-label="Empty matrix" rows={[]} columns={[]} cells={[]} />
    </div>
  ),
};

export const TooltipLegendPairingReference: Story = {
  name: "Reference — tooltip + legend pairing",
  parameters: {
    docs: {
      description: {
        story:
          "Multi-series Cartesian specimen — solid **Chart.Tooltip.Content** over plot marks; legend below. Static wireframe until **Chart.Area** ships.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className={chartCartesianWireframeClasses}>
        <div className={`absolute inset-0 ${backgroundPatternDotGridClasses}`} aria-hidden />
        <div className="absolute inset-x-8 bottom-8 top-10 flex items-end justify-between gap-1" aria-hidden>
          {[28, 42, 55, 72, 68, 48, 36].map((height, index) => (
            <div
              key={height}
              className={cn(
                "w-2 rounded-full bg-border/80",
                index === 4 && "bg-primary/35 shadow-[0_0_18px_4px_color-mix(in_srgb,var(--color-primary)_35%,transparent)]",
              )}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <div
          className={chartTooltipCrosshairClasses}
          style={{ left: "62%", bottom: "2rem", top: "1.5rem" }}
          aria-hidden
        />
        <div className="absolute left-[54%] top-6 z-10">
          <Chart.Tooltip.Content
            label="Apr 12, 2026"
            items={chartTooltipItemsFromConfig(occupancySeriesConfig, occupancyTooltipValues)}
          />
        </div>
      </div>
      <Chart.Legend config={occupancySeriesConfig} />
    </div>
  ),
};

export const AreaSingleSeries: Story = {
  name: "Pattern — area (single series)",
  parameters: {
    docs: {
      description: {
        story:
          "Single semantic series — `chartSeriesConfigFromTone` + primary stroke. Hover for crosshair tooltip; categorical palette not used.",
      },
    },
  },
  render: () => (
    <Chart.Cartesian
      className="max-w-lg"
      data={occupancyAreaData}
      config={occupiedToneConfig}
      seriesKeys={["occupied"]}
      periodKind="month"
      aria-label="Occupied units over time"
    />
  ),
};

const followerHistoryData = [14_100, 14_600, 15_100, 15_600, 16_200, 17_300, 18_400].map((followers, index) => ({
  date: new Date(2026, 5 + index, 1),
  followers,
}));
const followerToneConfig = chartSeriesConfigFromTone("followers", "Followers", "primary");
const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short" });

export const CartesianMonthlyLevel: Story = {
  name: "Reference — monthly level (fitted axis, month ticks)",
  parameters: {
    docs: {
      description: {
        story:
          "A level that never nears 0 (followers on the 1st of each month). `yDomain=\"data\"` fits the axis to the values so the growth fills the plot; `xTickValues` puts a tick on every point, last month included; `xTickFormat` reads them as months (\"Jun\", not \"Jun 1\"). Defaults: `yDomain=\"zero\"`, about six scale-chosen ticks, month and day labels.",
      },
    },
  },
  render: () => (
    <Chart.Cartesian
      className="max-w-lg"
      data={followerHistoryData}
      config={followerToneConfig}
      seriesKeys={["followers"]}
      periodKind="month"
      yDomain="data"
      xTickValues={followerHistoryData.map((point) => point.date)}
      xTickFormat={(date) => monthLabel.format(date)}
      animate="none"
      aria-label="Followers on the 1st of each month"
    />
  ),
};

export const CartesianNoDataGaps: Story = {
  name: "Pattern — Cartesian no-data gaps",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    ...withStoryCopySource(
      {
        docs: {
          description: {
            story:
              "Partial window with no values — hatch + muted **Badge** over the missing x-run; the series draws only where values exist. Default hatch rule: **gap when every plotted series key is null** at that x (`noData.mode=\"plotted\"`). Multi-series still breaks each line independently via `defined()`. Not the full-card empty (**State — insufficient reach data**) and not **Skeleton** / **Chart.Loading**. Copy Show code — do not invent hatch chrome.",
          },
        },
      },
      `
import { Chart, chartSeriesConfigFromTone } from "@thewhatmatters/wmds";

const config = chartSeriesConfigFromTone("reach", "Reach", "primary");

const start = new Date(2026, 5, 1);
const data = Array.from({ length: 30 }, (_, index) => {
  const date = new Date(start);
  date.setDate(start.getDate() + index);
  const offset = index - 10;
  const reach = index < 10 ? null : Math.round(4150 + Math.sin(offset / 4) * 80 + offset * 6);
  return { date, reach };
});

<Chart.Cartesian
  data={data}
  config={config}
  seriesKeys={["reach"]}
  periodKind="month"
  noData={{ label: "No data" }}
  aria-label="Reach over 30 days. Early dates have no data."
/>
      `,
    ),
  },
  render: () => (
    <Chart.Cartesian
      className="max-w-3xl"
      data={reachLeadingGapData}
      config={reachToneConfig}
      seriesKeys={["reach"]}
      periodKind="month"
      noData={{ label: "No data" }}
      aria-label="Reach over 30 days. Early dates have no data."
    />
  ),
};

export const CartesianGapModesReference: Story = {
  name: "Reference — Cartesian gap modes",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "Interior null run (single series) and multi-series **plotted** rule: hatch only when every key in `seriesKeys` is missing. Typical stays defined, so the leading reach nulls break that line without covering typical. `mode=\"all\"` would require every config key to be null. Full-window empty remains a Card.Body Pattern — not this hatch.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className={kpiMetaClasses}>Interior gap — plotted series null</span>
        <Chart.Cartesian
          data={reachInteriorGapData}
          config={reachToneConfig}
          seriesKeys={["reach"]}
          periodKind="month"
          noData={{ label: "No data" }}
          aria-label="Reach with an interior no-data gap"
        />
      </div>
      <div className="flex flex-col gap-2">
        <span className={kpiMetaClasses}>Multi-series — hatch when all plotted keys are null</span>
        <Chart.Cartesian
          data={reachMultiSeriesGapData}
          config={reachMultiSeriesConfig}
          periodKind="month"
          noData={{ label: "No data" }}
          aria-label="Typical and daily reach; daily series starts after a gap"
        />
        <Chart.Legend config={reachMultiSeriesConfig} />
      </div>
    </div>
  ),
};

export const AreaMultiSeries: Story = {
  name: "Pattern — area (multi series + legend)",
  parameters: {
    docs: {
      description: {
        story:
          "Multi-series — `chartSeriesConfigFromKeys` assigns **chartSeriesColor** indices. Tooltip rows and **Chart.Legend** share the same config.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Chart.Cartesian
        data={occupancyAreaData}
        config={occupancySeriesConfig}
        periodKind="month"
        aria-label="Occupied and available units over time"
      />
      <Chart.Legend config={occupancySeriesConfig} />
    </div>
  ),
};

export const OccupancyHistoryInCard: Story = {
  name: "Pattern — occupancy history in Card",
  argTypes: {
    bodyState: chartCardBodyStateArgType,
  },
  args: {
    bodyState: "resolved",
  },
  parameters: {
    ...chartCardBodyStateControlsParameters,
    ...withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "History companion to the capacity KPI — **Card.Header** Select scopes period; inset well + **`bodyTerminal`**. State chips: **Initial load** = Skeleton shimmer ([Motion Dev](https://motion.dev/examples/react-skeleton-shimmer)); **Retrieving** = **Chart.Loading**; **Resolved** = path draw enter — click **Resolved** again to replay.",
        },
      },
    },
    `
import {
  Card,
  Chart,
  Select,
  chartSeriesConfigFromKeys,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantWellClasses,
  cardTitleClasses,
  type ChartCartesianPoint,
  type SelectOption,
} from "@thewhatmatters/wmds";

const config = chartSeriesConfigFromKeys([
  { key: "occupied", label: "Occupied units" },
  { key: "available", label: "Available units" },
]);

export function OccupancyHistoryCard({
  data,
  periodOptions,
}: {
  data: ChartCartesianPoint[];
  periodOptions: SelectOption[];
}) {
  return (
    <Card shape="rounded" bodyTerminal className="max-w-lg">
      <Card.Header
        start={<h2 className={cardTitleClasses}>Occupancy history</h2>}
        end={<Select aria-label="Reporting period" size="sm" options={periodOptions} defaultValue="month" className="w-36" />}
      />
      <Card.Body>
        <div className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantWellClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
          <Chart.Cartesian data={data} config={config} periodKind="month" minHeight={220} animate="initial" />
          <Chart.Legend config={config} />
        </div>
      </Card.Body>
    </Card>
  );
}
    `,
    ),
  },
  render: function OccupancyHistoryInCardRender(args) {
    const { bodyState, enterGeneration, setBodyState } = useChartCardBodyStateFromArgs(args);
    const [period, setPeriod] = useState("month");

    return (
      <ChartCardBodyStatePreview
        bodyState={bodyState}
        onBodyStateChange={setBodyState}
        resolvedHint="Path draw enter (Motion)"
      >
        <OccupancyHistoryCardPattern
          bodyState={bodyState}
          period={period}
          onPeriodChange={setPeriod}
          chartEnterKey={enterGeneration}
        />
      </ChartCardBodyStatePreview>
    );
  },
};

export const SegmentedBarFillReference: Story = {
  name: "Reference — segment fills",
  parameters: {
    docs: {
      description: {
        story:
          "Fill variants on the same `144/200` meter — **`velocity`** (occupancy-style tone fade) vs **`semantic`** (RAG red → orange → yellow → green). Prefer **velocity** in KPI cards; **semantic** for utilization / health thresholds.",
      },
    },
  },
  render: () => (
    <div className="flex max-w-lg flex-col gap-8">
      <div className="flex flex-col gap-2">
        <span className={kpiMetaClasses}>fill=&quot;velocity&quot;</span>
        <Chart.Frame>
          <Chart.SegmentedBar value={144} max={200} tone="primary" fill="velocity" label="Occupancy 72%" />
        </Chart.Frame>
      </div>
      <div className="flex flex-col gap-2">
        <span className={kpiMetaClasses}>fill=&quot;semantic&quot; (RAG)</span>
        <Chart.Frame>
          <Chart.SegmentedBar value={144} max={200} fill="semantic" label="Utilization 72%" />
        </Chart.Frame>
      </div>
    </div>
  ),
};

export const OccupancyInCard: Story = {
  name: "Pattern — occupancy KPI in Card",
  argTypes: {
    bodyState: chartCardBodyStateArgType,
  },
  args: {
    bodyState: "resolved",
  },
  parameters: {
    ...chartCardBodyStateControlsParameters,
    ...withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Dashboard widget — hero percent + inline mono trend, **Chart.SegmentedBar** in inset well (same shell as history pattern), **Card.Footer** on skeleton and resolved. **Retrieving** = **Chart.Loading**; **Resolved** = spring fill ([Motion progress bar](https://motion.dev/examples/react-loading-progress-bar)). Click **Resolved** to replay.",
        },
      },
    },
    `
import { Button, Card, Chart, Select, chartFormatPercent, chartKpiHeroRowClasses, chartKpiHeroValueClasses, chartKpiTrendLabelClasses, chartKpiTrendRowClasses, chartKpiTrendValueClasses, cardLayoutBodyOccupantInsetXClasses, cardLayoutBodyOccupantPadYClasses, cardLayoutBodyOccupantWellClasses, cardTitleClasses } from "@thewhatmatters/wmds";

const occupied = 144;
const total = 200;
const periodOptions = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "year", label: "This year" },
];

<Card shape="rounded" className="max-w-lg">
  <Card.Header
    start={<h2 className={cardTitleClasses}>Occupancy score</h2>}
    end={
      <Select
        aria-label="Reporting period"
        size="sm"
        options={periodOptions}
        defaultValue="month"
        className="w-36"
      />
    }
  />
  <Card.Body>
    <div className={\`flex flex-col gap-2 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantWellClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
      <div className={chartKpiHeroRowClasses}>
        <span className={chartKpiHeroValueClasses}>{chartFormatPercent(occupied, total)}</span>
        <div className={chartKpiTrendRowClasses}>
          <span className={\`\${chartKpiTrendValueClasses} text-success\`}>+4.2%</span>
          <span className={chartKpiTrendLabelClasses}>From last month</span>
        </div>
      </div>
      <Chart.Frame>
        <Chart.SegmentedBar value={occupied} max={total} tone="primary" fill="velocity" animate="initial" />
      </Chart.Frame>
    </div>
  </Card.Body>
  <Card.Footer>
    <span className="type-supporting text-muted">Occupied units: {occupied}/{total}</span>
    <Button role="secondary" size="sm">
      View breakdown
    </Button>
  </Card.Footer>
</Card>
    `,
    ),
  },
  render: function OccupancyInCardRender(args) {
    const { bodyState, enterGeneration, setBodyState } = useChartCardBodyStateFromArgs(args);
    const [period, setPeriod] = useState("month");

    return (
      <ChartCardBodyStatePreview
        bodyState={bodyState}
        onBodyStateChange={setBodyState}
        resolvedHint="Spring fill enter (Motion progress bar)"
      >
        <OccupancyKpiCardPattern
          bodyState={bodyState}
          period={period}
          onPeriodChange={setPeriod}
          barEnterKey={enterGeneration}
        />
      </ChartCardBodyStatePreview>
    );
  },
};

const channelLegend = {
  widget: {
    label: "Chat widget",
    color: chartSeriesColor(0),
    value: "1,569",
    percent: "46%",
    delta: { label: "+8%", direction: "up" },
  },
  email: {
    label: "Email",
    color: chartSeriesColor(1),
    value: "921",
    percent: "27%",
    delta: { label: "-3%", direction: "down" },
  },
  whatsapp: {
    label: "WhatsApp",
    color: chartSeriesColor(2),
    value: "580",
    percent: "17%",
    delta: { label: "+21%", direction: "up" },
  },
  slack: {
    label: "Slack Connect",
    color: chartSeriesColor(3),
    value: "342",
    percent: "10%",
    delta: { label: "+2%", direction: "up" },
  },
} satisfies ChartSeriesConfig;

const ringWellClasses = [
  "flex w-full flex-col items-center gap-6",
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantInsetXClasses,
].join(" ");

function SegmentedRingExamples() {
  return (
    <div className="grid w-full gap-6 lg:grid-cols-2">
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Channels</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={2842}
              max={3412}
              tone="primary"
              size="lg"
              centerValue="3,412"
              centerLabel="conversations"
              label="3,412 conversations"
              animate="none"
            />
            <Chart.Legend variant="tabular" config={channelLegend} className="w-full" />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Weekly goals</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={38}
              max={100}
              tone="primary"
              size="md"
              centerValue="38%"
              centerLabel="of weekly goals"
              label="Weekly goals 38%"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Over capacity</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={128}
              max={100}
              tone="primary"
              size="md"
              centerValue="128%"
              centerLabel="of goal"
              label="Goal 128%"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Empty</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={0}
              max={3412}
              tone="primary"
              size="md"
              centerValue="0"
              centerLabel="conversations"
              label="0 conversations"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Not connected</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={0}
              max={100}
              tone="primary"
              size="md"
              unavailable={{ reason: "Source is not connected" }}
              label="Conversations"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
    </div>
  );
}

const revenueByLineConfig = chartSeriesConfigFromTone("revenue", "Revenue", "primary");

const revenueByLineData = [
  { date: new Date(2026, 0, 1), revenue: 18420 },
  { date: new Date(2026, 1, 1), revenue: 22100 },
  { date: new Date(2026, 2, 1), revenue: 19840 },
  { date: new Date(2026, 3, 1), revenue: 24610 },
  { date: new Date(2026, 4, 1), revenue: 27330 },
  { date: new Date(2026, 5, 1), revenue: 26150 },
];

function RevenueByLineDemo() {
  return (
    <div className="flex w-full max-w-5xl flex-col gap-6">
      <section>
        <Card>
        <Card.Header start={<h2 className={cardTitleClasses}>Revenue by line</h2>} />
        <Card.Body>
          <div
            className={`grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_16rem] ${cardLayoutBodyOccupantPadYClasses} ${cardLayoutBodyOccupantWellClasses} ${cardLayoutBodyOccupantInsetXClasses}`}
          >
            <Chart.Cartesian
              data={revenueByLineData}
              config={revenueByLineConfig}
              seriesKeys={["revenue"]}
              periodKind="month"
              minHeight={220}
              animate="none"
              aria-label="Revenue by month"
            />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              <Stat label="Subscriptions" value="$42,180" trend={{ value: "+12%", direction: "up" }} />
              <Stat label="Services" value="$18,640" trend={{ value: "-3%", direction: "down" }} />
              <Stat label="Licenses" value="$9,210" trend={{ value: "0%", direction: "neutral" }} />
            </div>
          </div>
        </Card.Body>
        </Card>
      </section>
      <section>
        <Card>
        <Card.Header start={<h2 className={cardTitleClasses}>Revenue by line</h2>} />
        <Card.Body>
          <p className="type-body text-muted px-4 py-6" role="status">
            Revenue by line is not wired
          </p>
        </Card.Body>
        </Card>
      </section>
    </div>
  );
}

const segmentedRingShowCode = `
import { Card, Chart, cardLayoutBodyOccupantInsetXClasses, cardLayoutBodyOccupantPadYClasses, cardTitleClasses, chartSeriesColor, type ChartSeriesConfig } from "@thewhatmatters/wmds";

const channelLegend: ChartSeriesConfig = {
  widget: {
    label: "Chat widget",
    color: chartSeriesColor(0),
    value: "1,569",
    percent: "46%",
    delta: { label: "+8%", direction: "up" },
  },
  email: {
    label: "Email",
    color: chartSeriesColor(1),
    value: "921",
    percent: "27%",
    delta: { label: "-3%", direction: "down" },
  },
  whatsapp: {
    label: "WhatsApp",
    color: chartSeriesColor(2),
    value: "580",
    percent: "17%",
    delta: { label: "+21%", direction: "up" },
  },
  slack: {
    label: "Slack Connect",
    color: chartSeriesColor(3),
    value: "342",
    percent: "10%",
    delta: { label: "+2%", direction: "up" },
  },
};

const ringWellClasses = [
  "flex w-full flex-col items-center gap-6",
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantInsetXClasses,
].join(" ");

export function SegmentedRingExamples() {
  return (
    <div className="grid w-full gap-6 lg:grid-cols-2">
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Channels</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={2842}
              max={3412}
              tone="primary"
              size="lg"
              centerValue="3,412"
              centerLabel="conversations"
              label="3,412 conversations"
              animate="none"
            />
            <Chart.Legend variant="tabular" config={channelLegend} className="w-full" />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Weekly goals</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={38}
              max={100}
              tone="primary"
              size="md"
              centerValue="38%"
              centerLabel="of weekly goals"
              label="Weekly goals 38%"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Over capacity</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={128}
              max={100}
              tone="primary"
              size="md"
              centerValue="128%"
              centerLabel="of goal"
              label="Goal 128%"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Empty</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={0}
              max={3412}
              tone="primary"
              size="md"
              centerValue="0"
              centerLabel="conversations"
              label="0 conversations"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
      <section>
        <Card shape="rounded">
        <Card.Header start={<h2 className={cardTitleClasses}>Not connected</h2>} />
        <Card.Body>
          <div className={ringWellClasses}>
            <Chart.SegmentedRing
              value={0}
              max={100}
              tone="primary"
              size="md"
              unavailable={{ reason: "Source is not connected" }}
              label="Conversations"
              animate="none"
            />
          </div>
        </Card.Body>
      </Card>
      </section>
    </div>
  );
}
`;

export const SegmentedRingPattern: Story = {
  name: "Pattern — segmented ring",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Radial capacity meter. Partial (channels, weekly goal), over capacity (the arc clamps and a line marks it), empty, and not connected (`unavailable` — the track stays empty). **Chart.Legend** `variant=\"tabular\"` is the breakdown: swatch, label, mono value, percent, delta. `animate=\"none\"` holds the final fill; `animate=\"initial\"` sweeps, and reduced motion does not. **Chart.SegmentedBar** draws the same kind of tick in CSS until its host is measured.",
        },
      },
    },
    segmentedRingShowCode,
  ),
  render: function SegmentedRingPatternRender() {
    return <SegmentedRingExamples />;
  },
};

export const RevenueByLine: Story = {
  name: "Pattern — revenue by line",
  render: () => <RevenueByLineDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Chart beside a column of stats. The second card is the state until the source exists: say the line is not wired, and do not invent a series.",
        },
      },
    },
    `
import {
  Card,
  Chart,
  Stat,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantWellClasses,
  cardTitleClasses,
  chartSeriesConfigFromTone,
  type ChartCartesianPoint,
} from "@thewhatmatters/wmds";

const config = chartSeriesConfigFromTone("revenue", "Revenue", "primary");

const data: ChartCartesianPoint[] = [
  { date: new Date(2026, 0, 1), revenue: 18420 },
  { date: new Date(2026, 1, 1), revenue: 22100 },
  { date: new Date(2026, 2, 1), revenue: 19840 },
  { date: new Date(2026, 3, 1), revenue: 24610 },
  { date: new Date(2026, 4, 1), revenue: 27330 },
  { date: new Date(2026, 5, 1), revenue: 26150 },
];

export function RevenueByLine() {
  return (
    <div className="flex w-full max-w-5xl flex-col gap-6">
      <section>
        <Card>
        <Card.Header start={<h2 className={cardTitleClasses}>Revenue by line</h2>} />
        <Card.Body>
          <div
            className={\`grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_16rem] \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantWellClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}
          >
            <Chart.Cartesian
              data={data}
              config={config}
              seriesKeys={["revenue"]}
              periodKind="month"
              minHeight={220}
              animate="none"
              aria-label="Revenue by month"
            />
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              <Stat label="Subscriptions" value="$42,180" trend={{ value: "+12%", direction: "up" }} />
              <Stat label="Services" value="$18,640" trend={{ value: "-3%", direction: "down" }} />
              <Stat label="Licenses" value="$9,210" trend={{ value: "0%", direction: "neutral" }} />
            </div>
          </div>
        </Card.Body>
        </Card>
      </section>
      <section>
        <Card>
        <Card.Header start={<h2 className={cardTitleClasses}>Revenue by line</h2>} />
        <Card.Body>
          <p className="type-body text-muted px-4 py-6" role="status">
            Revenue by line is not wired
          </p>
        </Card.Body>
        </Card>
      </section>
    </div>
  );
}
`,
  ),
};

export const CompareToPreviousPeriod: Story = {
  name: "Pattern — compare to previous period",
  globals: lockedViewportGlobals("desktop"),
  render: () => <CompareToPreviousPeriodDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "This period against the last one. The previous period is a **reference** series (`chartReferenceSeriesEntry` — `variant: \"reference\"`): a dashed line in the subtler placeholder text colour, no fill, under the main line; the legend and tooltip show the dash, so it reads without colour. `dateKey` gives each point the previous period's own date for the tooltip; `missingLabel` shows text (\"Not reported yet\") in place of a missing value. Pass `null` for a missing day: the line breaks there. Here reach misses three days and stops early while the previous period runs the full width. Name both lines and the gaps in `aria-label`.",
        },
      },
    },
    `
import {
  Card,
  Chart,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantWellClasses,
  cardTitleClasses,
  chartReferenceSeriesEntry,
  chartSeriesColor,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

const config: ChartSeriesConfig = {
  reach: { label: "Daily reach", color: chartSeriesColor(0), missingLabel: "Not reported yet" },
  previous: chartReferenceSeriesEntry("Previous 30 days", { dateKey: "previousDate" }),
};

const data: ChartCartesianPoint[] = Array.from({ length: 30 }, (_, index) => {
  const missing = (index >= 9 && index <= 11) || index > 23;
  return {
    date: new Date(2026, 10, 18 + index),
    previousDate: new Date(2026, 9, 19 + index),
    reach: missing ? null : Math.round(1240 + Math.sin(index / 3) * 260 + index * 18),
    previous: Math.round(1080 + Math.cos(index / 4) * 180 + index * 6),
  };
});

export function CompareToPreviousPeriod() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-3xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach over 30 days</h2>} />
      <Card.Body>
        <div
          className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantWellClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}
        >
          <Chart.Cartesian
            data={data}
            config={config}
            seriesKeys={["reach", "previous"]}
            periodKind="month"
            minHeight={240}
            animate="none"
            aria-label="Daily reach over the last 30 days, with the previous 30 days as a dashed reference line. Reach is missing for Nov 27 to Nov 29 and not reported yet after Dec 11."
          />
          <Chart.Legend config={config} keys={["reach", "previous"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
`,
  ),
};

export const DailyBars: Story = {
  name: "Pattern — daily bars",
  globals: lockedViewportGlobals("desktop"),
  render: () => <DailyBarsDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A bar per day. A **bar** series (`chartBarSeriesEntry` — `variant: \"bar\"`) draws in the bar grey; `barTone` picks the best day's bar (`\"emphasis\"`, ink) and a day still coming in (`\"pending\"`, a dashed outline). Pass `null` where nothing is stored: that bar is blank, never zero, and has no hatch (`noData.ranges` still hatches a real outage). A **reference** series draws as a dashed line over the bars. The plot is one tab stop: Left and Right move between the days, Home and End go to the ends, the tooltip follows focus and Escape closes it, focus staying on the day. `pointLabel` names each bar — the date, the value and anything a pin or a callout shows about that day (\"2 posts\"), so nothing is said only in a picture.",
        },
      },
    },
    `
import {
  Card,
  Chart,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
  chartBarSeriesEntry,
  chartReferenceSeriesEntry,
  type ChartCartesianBarTone,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

const config: ChartSeriesConfig = {
  reach: chartBarSeriesEntry("Reach per day", { missingLabel: "No numbers yet" }),
  previous: chartReferenceSeriesEntry("Previous 30 days, same day", { dateKey: "previousDate" }),
};

/** Posts per day, by index — the bar's name says how many. */
const postsByDay: Record<number, number> = { 6: 1, 10: 1, 14: 2, 19: 1, 23: 1 };

/** No stored history for the first three days (blank bars); Aug 24 is the best day; the last day is still coming in. */
const data: ChartCartesianPoint[] = Array.from({ length: 30 }, (_, index) => ({
  date: new Date(2026, 7, 5 + index),
  previousDate: new Date(2026, 6, 6 + index),
  reach:
    index < 3 ? null : index === 19 ? 6400 : Math.round(1500 + Math.sin(index / 2.5) * 420 + index * 22),
  previous: Math.round(1150 + Math.cos(index / 3) * 240),
  posts: postsByDay[index] ?? 0,
}));

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function barTone(point: ChartCartesianPoint): ChartCartesianBarTone {
  if (point.date.getTime() === new Date(2026, 7, 24).getTime()) {
    return "emphasis";
  }
  return point.date.getTime() === new Date(2026, 8, 3).getTime() ? "pending" : "default";
}

function pointLabel(point: ChartCartesianPoint): string {
  const day = dayFormat.format(point.date);
  if (typeof point.reach !== "number") {
    return \`\${day}, no numbers yet\`;
  }
  const posts = typeof point.posts === "number" && point.posts > 0 ? \`, \${point.posts} \${point.posts === 1 ? "post" : "posts"}\` : "";
  const pending = barTone(point) === "pending" ? ", so far" : "";
  return \`\${day}, \${point.reach.toLocaleString("en-US")} reached\${pending}\${posts}\`;
}

export function DailyBars() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-4xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach per day</h2>} />
      <Card.Body>
        <div className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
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
            aria-label="Reach per day, Aug 5 to Sep 3, with the previous 30 days as a dashed line. Best day Aug 24, 6,400 reached."
          />
          <Chart.Legend config={config} keys={["reach", "previous"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
`,
  ),
};

export const WeeklyBars: Story = {
  name: "Reference — weekly bars",
  globals: lockedViewportGlobals("desktop"),
  render: () => <WeeklyBarsDemo />,
};

export const PostReachBars: Story = {
  name: "Pattern — bars per post",
  globals: lockedViewportGlobals("desktop"),
  render: () => <PostReachBarsDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "One bar per post, oldest first. Each post takes a slot (the x date is only its place); its own date rides along on the point and comes back through `tooltipLabel` (the tooltip header and the start of each bar's name) and `xTickFormat`. `barFill: \"series\"` on the bar series draws the bars in the series `color` (legend and tooltip follow); the default stays the bar grey. `barMaxWidth={48}` keeps a few posts from drawing as wide blocks (each bar stays centred on its slot) and `barGap={2}` sets a fixed 2px gap. The dashed median is a reference series with `extendToEdges`, so it runs the whole plot. `tooltipLines` adds the post's type and caption above the value and \"1.2x typical\" under it; text lines also join each bar's name. Keyboard, touch and Escape work as on **Pattern — daily bars**.",
        },
      },
    },
    `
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

/** One slot per post, oldest first: the x position is the slot, the post's own date rides along as \`postedAt\`. */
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
  typical: chartReferenceSeriesEntry(\`Typical (median), \${compact.format(typical)}\`, {
    extendToEdges: true,
    valueFormat: (value) => compact.format(value),
  }),
};

export function PostReachBars() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-4xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach per post</h2>} />
      <Card.Body>
        <div className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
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
              end: \`\${(postAt(point).reach / typical).toFixed(1)}x typical\`,
            })}
            aria-label={\`Reach for each of 12 posts, Jul 2 to Sep 3. Typical (median) \${compact.format(typical)}.\`}
          />
          <Chart.Legend config={reachConfig} keys={["reach", "typical"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
`,
  ),
};

export const PostRateBars: Story = {
  name: "Pattern — rate per post",
  globals: lockedViewportGlobals("desktop"),
  render: () => <PostRateBarsDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The same posts as a rate. `valueFormat` on a series entry sets its tooltip text (here a one-decimal percent, 6.1%) and the value in each bar's name; `yTickFormat` labels the axis. The dashed line is the pooled rate (all interactions over all reach), named in the legend — not the average of the bars, so it can sit off their middle. `tooltipLines` `end` takes a list: one line each.",
        },
      },
    },
    `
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

/** One slot per post, oldest first: the x position is the slot, the post's own date rides along as \`postedAt\`. */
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
const percent = (value: number) => \`\${value.toFixed(1)}%\`;

const postAt = (point: ChartCartesianPoint) => posts[point.post as number]!;
const postedAt = (point: ChartCartesianPoint) => dayFormat.format(postAt(point).postedAt);
const slotDate = (date: Date) => dayFormat.format(posts[data.findIndex((point) => point.date.getTime() === date.getTime())]!.postedAt);

const rateConfig: ChartSeriesConfig = {
  rate: chartBarSeriesEntry("Engagement rate per post", {
    barFill: "series",
    color: chartSeriesColor(0),
    valueFormat: percent,
  }),
  pooled: chartReferenceSeriesEntry(\`All 12 posts together, \${percent(pooledRate)}\`, {
    extendToEdges: true,
    valueFormat: percent,
  }),
};

export function PostRateBars() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-4xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Engagement rate per post</h2>} />
      <Card.Body>
        <div className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
          <Chart.Cartesian
            data={data.map((point) => ({ ...point, pooled: pooledRate }))}
            config={rateConfig}
            seriesKeys={["rate", "pooled"]}
            minHeight={280}
            animate="none"
            verticalGrid={false}
            barMaxWidth={48}
            barGap={2}
            yTickFormat={(value) => \`\${value}%\`}
            xTickFormat={slotDate}
            tooltipLabel={postedAt}
            tooltipLines={(point) => ({
              start: [postAt(point).type, postAt(point).caption],
              end: [
                \`\${postAt(point).interactions.toLocaleString("en-US")} interactions\`,
                \`\${postAt(point).reach.toLocaleString("en-US")} reach\`,
              ],
            })}
            aria-label={\`Engagement rate for each of 12 posts, Jul 2 to Sep 3. All 12 posts together \${percent(pooledRate)}.\`}
          />
          <Chart.Legend config={rateConfig} keys={["rate", "pooled"]} />
        </div>
      </Card.Body>
    </Card>
  );
}
`,
  ),
};

export const BarMaxWidth: Story = {
  name: "Reference — bar max width",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "`barMaxWidth={48}` `barGap={2}` at 1, 2, 12 and 120 bars. One and two posts sit in a row padded with empty slots on both sides (`null` values), so they stay centred in the plot; `xTickValues` lists the posts only, so an empty slot draws no label (and the last post's label stays centred on its bar). With more posts the default ticks pick evenly spaced posts. The median is on the posts only; `extendToEdges` runs it across the plot, even from one post, and `noData={false}` keeps the empty slots unhatched. A bar narrower than its slot is centred on it. At 120 the slot sets the width and the gap stays 2px (less on a narrow phone, leaving each bar 1px at least).",
      },
    },
  },
  render: () => <BarMaxWidthReference />,
};

export const DailyBarsWithPostPins: Story = {
  name: "Pattern — daily bars with post pins",
  globals: lockedViewportGlobals("desktop"),
  render: () => <PostPinsDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Daily bars with a pin over each day you posted, and the standout day's tooltip held open as a callout. `pin(point)` returns `{ src, alt, count, type }` (or `null`): on days 28px wide and more a 28px picture in a 2px surface ring (7px corners, a soft shadow) sits 4px above the bar, with a count badge from 2 posts; on narrower days (30 days on a phone) a 6px dot. A picture that is missing or fails to load shows the post type's glyph (`image`, `video`, `carousel`, `text`) on a grey square. The plot keeps the pin row's height free whenever `pin` is set, so nothing moves while pictures load. Pins are not tab stops and screen readers skip them: say the posts in `pointLabel`. `calloutIndex` keeps one day's tooltip open beside its bar, on the side with more room, never over that bar, and over as few pins as it can; when neither side fits it goes above the bar and stays inside the plot, and when that does not fit either there is none. Hovering or focusing another bar replaces it, and it comes back when that tooltip closes. Below `calloutMinWidth` (default 640px of chart) there is none, so phones show no callout. Screen readers skip it too: put what it says in text by the chart.",
        },
      },
    },
    `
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
  const posts = count > 0 ? \`, \${count} \${count === 1 ? "post" : "posts"}\` : "";
  return \`\${dayFormat.format(point.date)}, \${numberFormat.format(point.reach as number)} reached\${posts}\`;
}

function tooltipLines(point: ChartCartesianPoint) {
  const dayPosts = postsOn(point);
  if (dayPosts.length === 0) {
    return null;
  }
  const listed = dayPosts.slice(0, 3).map((post) => \`\${post.kind}: \${post.caption}\`);
  const more = dayPosts.length > 3 ? [\`and \${dayPosts.length - 3} more\`] : [];
  return {
    start: [...listed, ...more],
    end: point.day === best ? \`\${((point.reach as number) / typical).toFixed(1)}x typical\` : null,
  };
}

export function DailyBarsWithPostPins() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-5xl">
      <Card.Header start={<h2 className={cardTitleClasses}>Reach per day</h2>} />
      <Card.Body>
        <div className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}>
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
`,
  ),
};

export const CalloutContent: Story = {
  name: "Reference — callout with its own content",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "`calloutContent(point)` replaces the callout's whole panel body — here the top post's thumbnail, its caption and one line — with no date header or series rows. It is placed by its measured size, by the same rules. Hovering or focusing any bar, the standout included, still shows the full tooltip.",
      },
    },
  },
  render: () => <PostPinsDemo customCallout />,
};

export const WeeklyPinsDots: Story = {
  name: "Reference — weekly bars with dot pins",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "13 weekly bars over 90 days with `pinMode=\"dot\"`: each week is far wider than 28px, but every posting week takes the 6px dot, as on a phone, and the plot keeps only the dot's pin row free. The default `\"auto\"` would draw pictures here.",
      },
    },
  },
  render: () => <WeeklyPinsDemo />,
};

export const PinsKeyReference: Story = {
  name: "Reference — a key for the pins",
  parameters: {
    docs: {
      description: {
        story:
          "The legend beside a chart with pins: the bars' key, then `chartBarSeriesEntry(\"Pins mark the day you posted\", { barFill: \"series\", color: \"var(--color-border-emphasized)\", pinsKey: true })`. Colours tell the two squares apart, and in forced colours (Windows high contrast) there are none: with `pinsKey` the pins' key is there an 8px dot in the text colour, in the same box, so nothing in the row moves. In every other mode, and without the field, nothing changes. The entry is for **Chart.Legend**: leave it out of the config the chart draws.",
      },
    },
  },
  render: () => (
    <Chart.Legend
      config={{
        reach: chartBarSeriesEntry("Reach per day"),
        pins: chartBarSeriesEntry("Pins mark the day you posted", {
          barFill: "series",
          color: "var(--color-border-emphasized)",
          pinsKey: true,
        }),
      }}
    />
  ),
};

export const PostPinsPhone: Story = {
  name: "Reference — post pins on a phone",
  globals: lockedViewportGlobals("mobile"),
  parameters: {
    docs: {
      description: {
        story:
          "30 days at 390px: each day is under 28px, so a posting day takes a 6px dot. The chart is narrower than `calloutMinWidth`, so no callout is open; a tap opens a day's tooltip.",
      },
    },
  },
  render: () => <PostPinsDemo />,
};

export const PostPinsPhoneWeek: Story = {
  name: "Reference — post pins on a phone, 7 days",
  globals: lockedViewportGlobals("mobile"),
  parameters: {
    docs: {
      description: {
        story:
          "7 days at 390px: each day is wider than 28px, so pins are pictures — a day with 3 posts shows its top post and a count badge, and a picture that fails shows the Reel glyph. No callout on a phone.",
      },
    },
  },
  render: () => <PostPinsDemo days={7} />,
};

export const PreviousPeriodTicks: Story = {
  name: "Reference — previous period as ticks",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "30 daily bars and 13 weekly bars with the previous period as a tick on each bar: `chartReferenceSeriesEntry(label, { mark: \"tick\" })`. The tick is 2px tall with round ends, the bar's width plus 1px each side, in the text colour, and its bottom edge sits at the bar's previous value — inside the bar when the period beat it, above when it fell short. On the ink (`emphasis`) bar it draws in the surface colour where it crosses the bar; a `pending` bar (the day or week still coming in) and a missing previous value (the first day) draw none. The legend and tooltip key is the tick. The bars take the primary colour at 50% (`barFill: \"series\"`, `color: \"color-mix(in srgb, var(--color-primary) 50%, transparent)\"`) and `barRadius={3}` rounds their top corners. Pins are 28px pictures (2px surface ring, 7px corners, soft shadow) on days 28px and wider, dots below.",
      },
    },
  },
  render: () => <PreviousTicksDemo />,
};

export const PreviousPeriodTicksPhone: Story = {
  name: "Reference — previous period as ticks on a phone",
  globals: lockedViewportGlobals("mobile"),
  parameters: {
    docs: {
      description: {
        story:
          "The same charts at 390px: the same rule, each tick the bar's width plus 1px each side, so it scales with the bar. 30 days give dot pins.",
      },
    },
  },
  render: () => <PreviousTicksDemo />,
};

export const InverseCalloutMonoTicks: Story = {
  name: "Reference — inverse callout and mono ticks",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "`calloutTone=\"inverse\"` sets the standout post's callout (`calloutContent`) on an ink panel with 12px corners and a soft shadow; inside it `text-fg` is the surface colour and `text-muted` the surface at 80%, so the content — a thumbnail, a bold caption and one line — needs no colours of its own. `tickFont=\"mono\"` sets both axes' tick labels in the mono face at 11px (\"6K\", \"Aug 5\"). Both default to the sans tooltip panel and caption ticks.",
      },
    },
  },
  render: () => <PreviousTicksDemo inverseCallout monoTicks />,
};

export const InverseCalloutMonoTicksPhone: Story = {
  name: "Reference — inverse callout and mono ticks on a phone",
  globals: lockedViewportGlobals("mobile"),
  parameters: {
    docs: {
      description: {
        story:
          "The same charts at 390px: mono ticks on both axes. The chart is narrower than `calloutMinWidth`, so the callout is not shown; a tap opens a day's tooltip.",
      },
    },
  },
  render: () => <PreviousTicksDemo inverseCallout monoTicks />,
};

export const BarsWithoutAxes: Story = {
  name: "Reference — bars without axes",
  globals: lockedViewportGlobals("mobile"),
  parameters: {
    docs: {
      description: {
        story:
          "`axes=\"none\"` drops the grid and both axes' labels and keeps a 1px baseline in the border colour under the bars; the plot has no side margins, so the bars run edge to edge. For a phone card where the figures sit in text beside the chart. Tooltips, the keyboard and pins work as on any bar chart.",
      },
    },
  },
  render: () => <BarsWithoutAxesDemo />,
};

export const LongLeftLabels: Story = {
  name: "Reference — long numbers at the left",
  globals: lockedViewportGlobals("mobile"),
  parameters: {
    docs: {
      description: {
        story:
          "The plot starts far enough in for the widest number at the left, at every text size, and takes three fifths of the chart at most for it; numbers that fit the default margin leave it as it is. Without `yTickFormat`, numbers from 10,000 are short and say exactly the value of their line (\"10K\", \"10.05K\", \"10.005K\").",
      },
    },
  },
  render: () => <LongLeftLabelsDemo />,
};

export const SmallLeftNumbers: Story = {
  name: "Reference — small numbers at the left",
  parameters: {
    docs: {
      description: {
        story:
          "Each number at the left says exactly the value of its line. When every value drawn is a whole number, the comparison and other references included, only whole numbers get a label, and the lines at parts of one go: counts up to 1 have 0 and 1. One series with decimals brings them back. An app's own `yTickFormat` gets every label and line.",
      },
    },
  },
  render: () => <SmallLeftNumbersDemo />,
};

export const CalloutEdges: Story = {
  name: "Reference — callout near the edges",
  globals: lockedViewportGlobals("desktop"),
  parameters: {
    docs: {
      description: {
        story:
          "The callout takes the side with more room: the second day's goes after its bar, the second-last day's before it. On a narrow chart (here `calloutMinWidth={0}` at 26rem) neither side fits, so it sits above the bar — entirely above every bar, shifted to stay inside the plot; this one has room because its scale is fixed (`yDomain={[0, 20000]}`, shared with another chart). When there is no room above (the tallest bar on its own scale) no place leaves the bars clear, so there is no callout.",
      },
    },
  },
  render: () => <CalloutEdgesReference />,
};

export const DailyCountsWithMissingDays: Story = {
  name: "Pattern — daily counts with missing days",
  globals: lockedViewportGlobals("desktop"),
  render: () => <DailyCountsDemo />,
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Small whole-number counts per day. `curve=\"linear\"` draws straight segments between the days, so the line never suggests a value between two counts (the default `monotone` curve suits large, smooth series). `missingLabel` is a function of the point here: a missing day after the last reported day reads \"Not reported yet\", an earlier one \"No data\" — the series keeps its row in the tooltip on every missing day. Return `null` to drop the row instead. `noData.ranges` hatches only the real outage, not the pending days. Tap or drag along the plot on a phone to read a day; tap outside or scroll to close it.",
        },
      },
    },
    `
import {
  Card,
  Chart,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantWellClasses,
  cardTitleClasses,
  chartSeriesColor,
  type ChartCartesianPoint,
  type ChartSeriesConfig,
} from "@thewhatmatters/wmds";

/** The last day the source has reported; later days are still pending. */
const reportedThrough = new Date(2026, 11, 12);

const data: ChartCartesianPoint[] = [3, 5, 2, 4, null, null, 6, 3, 1, 4, 5, 2, null, null].map(
  (newFollowers, index) => ({ date: new Date(2026, 11, 1 + index), newFollowers }),
);

const config: ChartSeriesConfig = {
  newFollowers: {
    label: "New followers",
    color: chartSeriesColor(0),
    missingLabel: (point) => (point.date > reportedThrough ? "Not reported yet" : "No data"),
  },
};

export function DailyCounts() {
  return (
    <Card variant="outlined" bodyTerminal className="w-full max-w-3xl">
      <Card.Header start={<h2 className={cardTitleClasses}>New followers per day</h2>} />
      <Card.Body>
        <div
          className={\`flex flex-col gap-3 \${cardLayoutBodyOccupantPadYClasses} \${cardLayoutBodyOccupantWellClasses} \${cardLayoutBodyOccupantInsetXClasses}\`}
        >
          <Chart.Cartesian
            data={data}
            config={config}
            seriesKeys={["newFollowers"]}
            periodKind="month"
            curve="linear"
            noData={{ ranges: [{ start: new Date(2026, 11, 5), end: new Date(2026, 11, 6) }] }}
            minHeight={240}
            animate="none"
            aria-label="New followers per day, Dec 1 to Dec 14. No data for Dec 5 and Dec 6; Dec 13 and Dec 14 are not reported yet."
          />
        </div>
      </Card.Body>
    </Card>
  );
}
`,
  ),
};

const curveCompareConfig = chartSeriesConfigFromTone("newFollowers", "New followers", "primary");

export const CartesianCurveReference: Story = {
  name: "Reference — curve",
  parameters: {
    docs: {
      description: {
        story:
          "The same counts with each `curve`. **`monotone`** (default) — a smooth line that never overshoots a value; for large, continuous series. **`linear`** — straight segments between points; for small whole-number counts, where a curve between 2 and 5 reads as values that never happened. Chart-level: every line, area and reference line in the chart uses it.",
      },
    },
  },
  render: () => (
    <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
      {(["monotone", "linear"] as const).map((curve) => (
        <figure key={curve} className="m-0 flex flex-col gap-2">
          <figcaption className={`${typographyClass("caption")} text-muted`}>
            <code>curve=&quot;{curve}&quot;</code>
          </figcaption>
          <Chart.Cartesian
            data={dailyCountsData.map((point) => ({ ...point, newFollowers: point.newFollowers ?? 0 }))}
            config={curveCompareConfig}
            seriesKeys={["newFollowers"]}
            periodKind="month"
            curve={curve}
            minHeight={200}
            animate="none"
            aria-label={`New followers per day, drawn with the ${curve} curve`}
          />
        </figure>
      ))}
    </div>
  ),
};

export const PostingActivityThemedGrounds: Story = {
  name: "Reference — posting activity, neutral tone on themed grounds",
  parameters: {
    docs: {
      description: {
        story:
          "The neutral tone on a light page and inside wrappers themed `dark` and `studio` (a kit theme set on a section, not on `<html>`). Every step stands out more from the card than the one before, on every ground; the legend and the squares match, and \"No posts\" differs from the lowest step.",
      },
    },
  },
  render: () => (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <PostingActivityDemo tone="neutral" />
      <div data-theme="dark" className="rounded-2xl bg-body p-4">
        <PostingActivityDemo tone="neutral" />
      </div>
      <div data-theme="studio" className="rounded-2xl bg-body p-4">
        <PostingActivityDemo tone="neutral" />
      </div>
    </div>
  ),
};

export const PostingActivity: Story = {
  name: "Pattern — posting activity",
  render: () => <PostingActivityDemo />,
  parameters: withStoryCopySource(
    {
      wmdsLayout: "padded",
      docs: {
        description: {
          story:
            "**Chart.CalendarHeatmap** — one square per day, weeks as columns, months along the top only, five stepped shades with a legend whose words come from the app (\"No posts\" … \"4 or more a day\"). The title carries the number, so shade never carries the meaning alone. Every day is a grid cell named in words (\"3 posts on Aug 20\"): Tab reaches the grid once, arrows move by day (Up / Down) and week (Left / Right), Home / End go along the row, PageUp / PageDown four weeks; mouse hover or keyboard focus shows the same words in a label over that day's column, above the month labels (just over them beside the title), never over the squares; touch shows no label. A press, tap, Enter or Space picks the day's week (`onWeekSelect`) — squares are too small to tap one by one on a phone — and the line under the grid says it. `phoneStart` shows the last 6 months below `md`. A table of weeks carries the same numbers for screen readers (`table=\"visible\"` shows it). Nothing moves, so reduced motion has nothing to stop; the shade change on a new range is the fast colour tier and is off under reduced motion.",
        },
      },
    },
    `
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
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(\`\${date}T00:00:00Z\`));
const posts = (count: number) => \`\${count} \${count === 1 ? "post" : "posts"}\`;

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
          dayLabel={(day) => \`\${posts(day.value)} on \${shortDate(day.date)}\`}
          levelLabels={["No posts", "1 post a day", "2 posts a day", "3 posts a day", "4 or more a day"]}
          weekLabel={(item) => \`Week of \${shortDate(item.start)}\`}
          weekTotalLabel={(item) => posts(item.total)}
          labels={{ tableWeek: "Week", tableTotal: "Posts" }}
          selectedWeek={week?.start ?? null}
          onWeekSelect={setWeek}
        />
        <p className="type-supporting text-muted" aria-live="polite">
          {week ? \`Week of \${shortDate(week.start)} · \${posts(week.total)}\` : "Tap or press a day to see its week"}
        </p>
      </div>
    </Card>
  );
}
`,
  ),
};

export const PostingActivityLegendStart: Story = {
  name: "Reference — calendar heatmap with a line beside the legend",
  render: () => <PostingActivityDemo legendStart="Only you see this until your first 30 days are in." />,
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        story:
          "`legendStart` puts a short line of text at the start of the legend's line, with the legend at its end. The legend goes under the text when both don't fit; below 768px the text sits under the legend. Leave it out and the chart is as it was.",
      },
    },
  },
};
