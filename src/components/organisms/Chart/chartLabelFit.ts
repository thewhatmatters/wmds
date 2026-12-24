/** The least room between two axis labels, in px. */
export const chartLabelFitGap = 4;

function touches(a: DOMRect, b: DOMRect, gap: number): boolean {
  return a.left < b.right + gap && b.left < a.right + gap;
}

/** The least room between two words in `row`: a quarter of its text size, so it grows with the text, and never under 4px. */
export function chartLabelGapFor(row: Element): number {
  return Math.max(chartLabelFitGap, (parseFloat(getComputedStyle(row).fontSize) || 0) / 4);
}

/**
 * Hide every label that would touch one already shown, in document (time) order, so month names never print over
 * each other — a narrow card, 200% text, or every month passed as a tick. The first label always shows; a hidden
 * label keeps its place (`visibility: hidden`), so nothing moves. Boxes are compared, not positions, so labels
 * anchored at their start or end (a chart's first and last tick) and right-to-left rows work the same. Labels a
 * screen reader skips only (`aria-hidden` rows, SVG tick text): the data is named elsewhere. `keepLast` keeps the
 * last label (a chart's latest point), hiding every shown label it would touch, the first included.
 * `gap` is the least room between two labels, in px.
 */
export function hideOverlappingLabels(
  labels: Iterable<Element>,
  { keepLast = false, gap = chartLabelFitGap }: { keepLast?: boolean; gap?: number } = {},
): void {
  const items = [...labels] as (HTMLElement | SVGElement)[];
  for (const label of items) label.style.visibility = "";
  const measured = items.map((label) => ({ label, box: label.getBoundingClientRect() })).filter(({ box }) => box.width > 0);
  const shown: typeof measured = [];
  for (const item of measured) {
    if (shown.some((other) => touches(other.box, item.box, gap))) item.label.style.visibility = "hidden";
    else shown.push(item);
  }
  const last = measured[measured.length - 1];
  if (!keepLast || last == null || last.label.style.visibility !== "hidden") return;
  last.label.style.visibility = "";
  for (const item of shown) if (touches(item.box, last.box, gap)) item.label.style.visibility = "hidden";
}

/**
 * Move every label that would stick out between `left` and `right` back inside, by only what sticks out: a label centred
 * on a narrow bar at the chart's edge. All others stay where they are. Run it before {@link hideOverlappingLabels}.
 *
 * `left` and `right` are the chart's edges in the labels' own coordinates, as `getBBox` gives them: places on the screen
 * would be the old ones while a change eases, and with reduced motion every change does, for 0.01ms (`global.css`).
 */
export function keepLabelsInside(labels: Iterable<SVGTextElement>, left: number, right: number): void {
  for (const label of labels) {
    const box = label.getBBox();
    // A label wider than the chart starts at its left edge.
    const shift = box.width === 0 ? 0 : Math.max(Math.min(0, right - (box.x + box.width)), left - box.x);
    // At once, for the same reason: the overlaps are read next.
    label.style.transition = "none";
    label.style.transform = shift === 0 ? "" : `translateX(${shift}px)`;
  }
}
