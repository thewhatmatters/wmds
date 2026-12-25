import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { chartForcedDashed, type ChartTooltipIndicator, type ChartTooltipItem } from "../../../lib/chartTheme";
import { cn } from "../../../lib/cn";
import { ChartForcedDash } from "./ChartForcedDash";
import { ChartReferenceDash } from "./ChartReferenceDash";
import {
  chartForcedDashHiddenClasses,
  chartForcedDashSlotClasses,
  chartTooltipIndicatorClasses,
  chartTooltipIndicatorSlotClasses,
  chartTooltipIndicatorSlotTickClasses,
  chartTooltipIndicatorSlotStackedClasses,
  chartTooltipRowStackedClasses,
  chartTooltipNameStackedClasses,
  chartTooltipDetailClasses,
  chartTooltipLabelClasses,
  chartTooltipLinesClasses,
  chartTooltipLinesEndClasses,
  chartTooltipLinesStartClasses,
  chartTooltipListClasses,
  chartTooltipNameClasses,
  chartTooltipPanelClasses,
  chartTooltipRowBodyClasses,
  chartTooltipMissingValueClasses,
  chartTooltipRowClasses,
  chartTooltipValueClasses,
} from "./chartStyles";

/** Layout-only — positioning comes from Chart.Tooltip shell. */
export type ChartTooltipContentLayoutClassName = string;

export interface ChartTooltipContentProps extends HTMLAttributes<HTMLDivElement> {
  /** Header — formatted date or category at crosshair. */
  label?: string;
  items: ChartTooltipItem[];
  indicator?: ChartTooltipIndicator;
  hideLabel?: boolean;
  hideIndicator?: boolean;
  /** Extra lines under the header, above the series rows — muted caption text (a post's type, its caption start). */
  start?: ReactNode;
  /** Extra lines under the series rows — muted caption text ("1.2x typical"). */
  end?: ReactNode;
  className?: ChartTooltipContentLayoutClassName;
}

/**
 * Tooltip panel rows — shadcn Chart parity on WMDS tokens (ADR-0015).
 * Series name left; sans value right in tabular figures (`justify-between`).
 */
export function ChartTooltipContent({
  label,
  items,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  start,
  end,
  className,
  ...props
}: ChartTooltipContentProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const hasDetail = items.some((item) => item.detail != null);
  const detailKey = hasDetail ? items.map((item) => `${item.key}:${item.label}:${item.detail ?? ""}`).join("|") : "";
  /** Rows whose date dropped under the label because it did not fit beside it (panel capped by `maxWidth`). */
  const [stacked, setStacked] = useState<{ key: string; stacked: boolean }>({ key: "", stacked: false });
  const isStacked = hasDetail && stacked.key === detailKey && stacked.stacked;
  const hasTickRow = !hideIndicator && items.some((item) => item.indicator === "tick");
  const hasDashedRow = hasTickRow || (!hideIndicator && items.some((item) => item.indicator === "dashed"));

  const hasForcedDash = !hideIndicator && items.some((item) => chartForcedDashed(item.forcedSeries));

  useLayoutEffect(() => {
    if (!hasDetail || stacked.key === detailKey) {
      return;
    }
    const names = listRef.current?.querySelectorAll<HTMLElement>("[data-tooltip-name]") ?? [];
    const overflows = [...names].some((name) => name.scrollWidth > name.clientWidth + 1);
    // Measured once per set of rows, before paint: inline first, stacked only when a row overflows.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStacked({ key: detailKey, stacked: overflows });
  }, [detailKey, hasDetail, stacked.key]);

  return (
    <div {...props} className={cn(chartTooltipPanelClasses, className)}>
      {label != null && !hideLabel ? (
        <p className={chartTooltipLabelClasses}>{label}</p>
      ) : null}
      {start != null ? (
        <div className={cn(chartTooltipLinesClasses, chartTooltipLinesStartClasses)} data-tooltip-lines="start">
          {start}
        </div>
      ) : null}
      <ul ref={listRef} className={cn(chartTooltipListClasses, "m-0 list-none p-0")}>
        {items.map((item) => {
          const itemIndicator = item.indicator ?? indicator;
          const mark = hideIndicator ? null : item.indicator === "dashed" ? (
            <ChartReferenceDash color={item.color} />
          ) : (
            <span
              className={chartTooltipIndicatorClasses(
                itemIndicator,
                chartForcedDashed(item.forcedSeries) ? chartForcedDashHiddenClasses : undefined,
              )}
              data-forced-series={item.forcedSeries}
              style={
                itemIndicator === "dashed"
                  ? { borderColor: item.color }
                  : { backgroundColor: item.color }
              }
              aria-hidden
            />
          );
          const forcedMark = hasForcedDash ? (
            <span className={chartForcedDashSlotClasses}>
              {mark}
              {chartForcedDashed(item.forcedSeries) ? <ChartForcedDash series={item.forcedSeries!} /> : null}
            </span>
          ) : (
            mark
          );
          return (
            <li key={item.key} className={cn(chartTooltipRowClasses, isStacked && chartTooltipRowStackedClasses)}>
              {hasDashedRow && mark != null ? (
                <span
                  className={cn(
                    hasTickRow ? chartTooltipIndicatorSlotTickClasses : chartTooltipIndicatorSlotClasses,
                    isStacked && chartTooltipIndicatorSlotStackedClasses,
                    hasForcedDash && "forced-colors:w-6",
                  )}
                >
                  {forcedMark}
                </span>
              ) : (
                forcedMark
              )}
              <span className={chartTooltipRowBodyClasses}>
                <span
                  className={cn(chartTooltipNameClasses, isStacked && item.detail != null && chartTooltipNameStackedClasses)}
                  data-tooltip-name=""
                >
                  {item.label}
                  {item.detail != null ? (
                    <span className={chartTooltipDetailClasses}>
                      {isStacked ? item.detail : ` · ${item.detail}`}
                    </span>
                  ) : null}
                </span>
                <span className={item.missing ? chartTooltipMissingValueClasses : chartTooltipValueClasses}>
                  {item.value}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {end != null ? (
        <div className={cn(chartTooltipLinesClasses, chartTooltipLinesEndClasses)} data-tooltip-lines="end">
          {end}
        </div>
      ) : null}
    </div>
  );
}
