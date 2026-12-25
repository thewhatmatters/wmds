import type { HTMLAttributes } from "react";
import {
  chartSeriesDisplayColor,
  isChartBarSeries,
  isChartReferenceSeries,
  isChartReferenceTickSeries,
  type ChartSeriesConfig,
  type ChartSeriesConfigDelta,
  type ChartSeriesConfigEntry,
  chartForcedDashed,
  chartForcedSeries,
} from "../../../lib/chartTheme";
import { cn } from "../../../lib/cn";
import { ChartForcedDash } from "./ChartForcedDash";
import { ChartReferenceDash } from "./ChartReferenceDash";
import {
  chartForcedDashHiddenClasses,
  chartForcedDashTabularItemClasses,
  chartForcedHollowClasses,
  chartLegendClasses,
  chartLegendItemClasses,
  chartLegendLabelClasses,
  chartLegendSwatchClasses,
  chartLegendSwatchSquareClasses,
  chartLegendSwatchTickClasses,
  chartLegendTabularClasses,
  chartLegendTabularDeltaClasses,
  chartLegendTabularItemClasses,
  chartLegendTabularLabelClasses,
  chartLegendTabularPercentClasses,
  chartLegendTabularValueClasses,
} from "./chartStyles";

/** Layout-only — margin in Card.Body below plot. */
export type ChartLegendLayoutClassName = string;

export const chartLegendVariants = ["series", "tabular"] as const;

export type ChartLegendVariant = (typeof chartLegendVariants)[number];

export interface ChartLegendProps extends HTMLAttributes<HTMLDivElement> {
  config: ChartSeriesConfig;
  /** Subset and order — defaults to Object.keys(config). */
  keys?: string[];
  /**
   * `series` — swatch and label (Cartesian, unit grid).
   * `tabular` — swatch, label, mono value, percent, delta.
   */
  variant?: ChartLegendVariant;
  className?: ChartLegendLayoutClassName;
}

function deltaClass(delta: ChartSeriesConfigDelta | undefined): string {
  return chartLegendTabularDeltaClasses[delta?.direction ?? "flat"];
}

/** Swatch — a dot, a square for a bar series, or for a reference series the dash it draws (so the key reads without colour). */
function ChartLegendSwatch({
  entry,
  forcedSeries,
  parts,
}: {
  entry: ChartSeriesConfigEntry;
  forcedSeries: string | undefined;
  parts: boolean;
}) {
  if (isChartReferenceTickSeries(entry)) {
    return (
      <span
        className={chartLegendSwatchTickClasses}
        style={{ backgroundColor: chartSeriesDisplayColor(entry) }}
        data-series-variant="reference"
        data-series-mark="tick"
        aria-hidden
      />
    );
  }
  if (isChartReferenceSeries(entry)) {
    return (
      <ChartReferenceDash color={chartSeriesDisplayColor(entry)} data-series-variant="reference" />
    );
  }

  const dashed = chartForcedDashed(forcedSeries);
  return (
    <>
      <span
        className={cn(
          isChartBarSeries(entry) ? chartLegendSwatchSquareClasses : chartLegendSwatchClasses,
          dashed && (parts ? chartForcedHollowClasses : chartForcedDashHiddenClasses),
        )}
        style={{ backgroundColor: chartSeriesDisplayColor(entry) }}
        data-forced-series={dashed && parts ? undefined : forcedSeries}
        aria-hidden
      />
      {dashed && !parts ? <ChartForcedDash series={forcedSeries!} /> : null}
    </>
  );
}

/** Series key row — same config as **Chart.Tooltip.Content** (ADR-0015). */
export function ChartLegend(props: ChartLegendProps) {
  return <ChartLegendRows {...props} />;
}

/** `parts`: the key of a **Chart.UnitGrid**, whose squares can't have a line's dash in forced colours. */
export function ChartLegendRows({
  config,
  keys,
  variant = "series",
  className,
  parts = false,
  ...props
}: ChartLegendProps & { parts?: boolean }) {
  const legendKeys = keys ?? Object.keys(config);
  const tabular = variant === "tabular";
  const dashedKeys = !parts && legendKeys.some((key) => chartForcedDashed(chartForcedSeries(config, key)));

  return (
    <div
      {...props}
      className={cn(tabular ? chartLegendTabularClasses : chartLegendClasses, className)}
      role="list"
    >
      {legendKeys.map((key) => {
        const entry = config[key];
        if (entry == null) {
          return null;
        }

        if (tabular) {
          return (
            <div key={key} className={cn(chartLegendTabularItemClasses, dashedKeys && chartForcedDashTabularItemClasses)} role="listitem">
              <ChartLegendSwatch entry={entry} forcedSeries={chartForcedSeries(config, key)} parts={parts} />
              <span className={chartLegendTabularLabelClasses}>{entry.label}</span>
              <span className={chartLegendTabularValueClasses}>{entry.value}</span>
              <span className={chartLegendTabularPercentClasses}>{entry.percent}</span>
              <span className={deltaClass(entry.delta)}>{entry.delta?.label}</span>
            </div>
          );
        }

        return (
          <div key={key} className={chartLegendItemClasses} role="listitem">
            <ChartLegendSwatch entry={entry} forcedSeries={chartForcedSeries(config, key)} parts={parts} />
            <span className={chartLegendLabelClasses}>{entry.label}</span>
          </div>
        );
      })}
    </div>
  );
}
