import type { HTMLAttributes } from "react";
import type { ChartTooltipIndicator, ChartTooltipItem } from "../../../lib/chartTheme";
import { cn } from "../../../lib/cn";
import {
  chartTooltipIndicatorClasses,
  chartTooltipDetailClasses,
  chartTooltipLabelClasses,
  chartTooltipListClasses,
  chartTooltipNameClasses,
  chartTooltipReferenceIndicatorClasses,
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
  className?: ChartTooltipContentLayoutClassName;
}

/**
 * Tooltip panel rows — shadcn Chart parity on WMDS tokens (ADR-0015).
 * Series name left; tabular mono value right (`justify-between`).
 */
export function ChartTooltipContent({
  label,
  items,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  className,
  ...props
}: ChartTooltipContentProps) {
  return (
    <div {...props} className={cn(chartTooltipPanelClasses, className)}>
      {label != null && !hideLabel ? (
        <p className={chartTooltipLabelClasses}>{label}</p>
      ) : null}
      <ul className={cn(chartTooltipListClasses, "m-0 list-none p-0")}>
        {items.map((item) => {
          const itemIndicator = item.indicator ?? indicator;
          return (
            <li key={item.key} className={chartTooltipRowClasses}>
              {!hideIndicator && item.indicator === "dashed" ? (
                <span
                  className={chartTooltipReferenceIndicatorClasses}
                  style={{ color: item.color }}
                  aria-hidden
                />
              ) : !hideIndicator ? (
                <span
                  className={chartTooltipIndicatorClasses(itemIndicator)}
                  style={
                    itemIndicator === "dashed"
                      ? { borderColor: item.color }
                      : { backgroundColor: item.color }
                  }
                  aria-hidden
                />
              ) : null}
              <span className={chartTooltipRowBodyClasses}>
                <span className={chartTooltipNameClasses}>
                  {item.label}
                  {item.detail != null ? (
                    <span className={chartTooltipDetailClasses}> · {item.detail}</span>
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
    </div>
  );
}
