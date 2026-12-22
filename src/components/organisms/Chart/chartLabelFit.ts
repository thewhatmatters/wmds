/** The least room between two axis labels, in px. */
export const chartLabelFitGap = 4;

/**
 * Hide every label that would touch the one shown before it, left to right (right to left in RTL), so month names
 * never print over each other — a narrow card, 200% text, or every month passed as a tick. The first label always
 * shows; a hidden label keeps its place (`visibility: hidden`), so nothing moves. Labels a screen reader skips only
 * (`aria-hidden` rows, SVG tick text): the data is named elsewhere. `keepLast` keeps the last label too (a chart's
 * latest point), hiding the shown labels before it that it would touch.
 */
export function hideOverlappingLabels(
  labels: Iterable<Element>,
  { rtl = false, keepLast = false }: { rtl?: boolean; keepLast?: boolean } = {},
): void {
  const items = [...labels] as (HTMLElement | SVGElement)[];
  for (const label of items) label.style.visibility = "";
  const ordered = items
    .map((label) => ({ label, box: label.getBoundingClientRect() }))
    .filter(({ box }) => box.width > 0)
    .sort((a, b) => (rtl ? b.box.right - a.box.right : a.box.left - b.box.left));
  let edge: number | null = null;
  for (const { label, box } of ordered) {
    const touches = edge != null && (rtl ? box.right > edge - chartLabelFitGap : box.left < edge + chartLabelFitGap);
    if (touches) {
      label.style.visibility = "hidden";
      continue;
    }
    edge = rtl ? box.left : box.right;
  }
  const last = ordered[ordered.length - 1];
  if (!keepLast || last == null || last.label.style.visibility !== "hidden") return;
  last.label.style.visibility = "";
  for (let index = ordered.length - 2; index >= 0; index -= 1) {
    const { label, box } = ordered[index]!;
    if (label.style.visibility === "hidden") continue;
    const touches = rtl ? box.left < last.box.right + chartLabelFitGap : box.right > last.box.left - chartLabelFitGap;
    if (!touches || index === 0) break;
    label.style.visibility = "hidden";
  }
}
