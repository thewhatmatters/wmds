import type { HTMLAttributes } from "react";
import {
  chartSeriesDisplayColor,
  isChartBarSeries,
  isChartReferenceSeries,
  isChartReferenceTickSeries,
  type ChartSeriesConfig,
  type ChartSeriesConfigDelta,
  type ChartSeriesConfigEntry,
} from "../../../lib/chartTheme";
import { cn } from "../../../lib/cn";
import { ChartReferenceDash } from "./ChartReferenceDash";
import {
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
function ChartLegendSwatch({ entry }: { entry: ChartSeriesConfigEntry }) {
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

  return (
    <span
      className={isChartBarSeries(entry) ? chartLegendSwatchSquareClasses : chartLegendSwatchClasses}
      style={{ backgroundColor: chartSeriesDisplayColor(entry) }}
      aria-hidden
    />
  );
}

/** Series key row — same config as **Chart.Tooltip.Content** (ADR-0015). */
export function ChartLegend({
  config,
  keys,
  variant = "series",
  className,
  ...props
}: ChartLegendProps) {
  const legendKeys = keys ?? Object.keys(config);
  const tabular = variant === "tabular";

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
            <div key={key} className={chartLegendTabularItemClasses} role="listitem">
              <ChartLegendSwatch entry={entry} />
              <span className={chartLegendTabularLabelClasses}>{entry.label}</span>
              <span className={chartLegendTabularValueClasses}>{entry.value}</span>
              <span className={chartLegendTabularPercentClasses}>{entry.percent}</span>
              <span className={deltaClass(entry.delta)}>{entry.delta?.label}</span>
            </div>
          );
        }

        return (
          <div key={key} className={chartLegendItemClasses} role="listitem">
            <ChartLegendSwatch entry={entry} />
            <span className={chartLegendLabelClasses}>{entry.label}</span>
          </div>
        );
      })}
    </div>
  );
}
