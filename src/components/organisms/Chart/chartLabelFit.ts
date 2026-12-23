/** The least room between two axis labels, in px. */
export const chartLabelFitGap = 4;

function touches(a: DOMRect, b: DOMRect): boolean {
  return a.left < b.right + chartLabelFitGap && b.left < a.right + chartLabelFitGap;
}

/**
 * Hide every label that would touch one already shown, in document (time) order, so month names never print over
 * each other — a narrow card, 200% text, or every month passed as a tick. The first label always shows; a hidden
 * label keeps its place (`visibility: hidden`), so nothing moves. Boxes are compared, not positions, so labels
 * anchored at their start or end (a chart's first and last tick) and right-to-left rows work the same. Labels a
 * screen reader skips only (`aria-hidden` rows, SVG tick text): the data is named elsewhere. `keepLast` keeps the
 * last label too (a chart's latest point), hiding the shown labels it would touch, except the first.
 */
export function hideOverlappingLabels(labels: Iterable<Element>, { keepLast = false }: { keepLast?: boolean } = {}): void {
  const items = [...labels] as (HTMLElement | SVGElement)[];
  for (const label of items) label.style.visibility = "";
  const measured = items.map((label) => ({ label, box: label.getBoundingClientRect() })).filter(({ box }) => box.width > 0);
  const shown: typeof measured = [];
  for (const item of measured) {
    if (shown.some((other) => touches(other.box, item.box))) item.label.style.visibility = "hidden";
    else shown.push(item);
  }
  const last = measured[measured.length - 1];
  if (!keepLast || last == null || last.label.style.visibility !== "hidden") return;
  last.label.style.visibility = "";
  for (const item of shown.slice(1)) if (touches(item.box, last.box)) item.label.style.visibility = "hidden";
}
