import { chartForcedDashKeyClasses, chartForcedDashKeyLineClasses } from "./chartStyles";

/** The key of a third or later line in forced colours only: the dash its line has there (`chartForcedSeries`). */
export function ChartForcedDash({ series }: { series: string }) {
  return (
    <svg
      className={chartForcedDashKeyClasses}
      viewBox="0 0 24 4"
      width={24}
      height={4}
      data-forced-series={series}
      aria-hidden
      focusable="false"
    >
      <line x1={0} x2={24} y1={2} y2={2} strokeWidth={1.5} className={chartForcedDashKeyLineClasses} />
    </svg>
  );
}
