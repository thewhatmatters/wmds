/** A row's box in the list, in layout pixels (transforms left out). */
export interface ReorderListBox {
  top: number;
  height: number;
}

/** The rows' values in the given order. A row the order doesn't name goes last; a name without a row is skipped. */
export function reorderListSort(order: readonly string[], values: readonly string[]): string[] {
  const present = new Set(values);
  const named = [...new Set(order)].filter((value) => present.has(value));
  const seen = new Set(named);
  return [...named, ...values.filter((value) => !seen.has(value))];
}

/** One value taken out and put back at `to`. */
export function reorderListMove(values: readonly string[], from: number, to: number): string[] {
  const next = [...values];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return next;
  next.splice(to, 0, moved);
  return next;
}

/**
 * The order to report: the rows in their new order, with every name that has no row (hidden, or not built
 * yet) still in the slot it had, so a move never drops it from a saved order.
 */
export function reorderListMerge(order: readonly string[], values: readonly string[]): string[] {
  const present = new Set(values);
  const rest = [...values];
  const merged = [...new Set(order)].map((value) => (present.has(value) ? (rest.shift() ?? value) : value));
  return [...merged, ...rest];
}

/**
 * Where a dragged row lands: it passes a neighbour once its leading edge is over that neighbour's middle.
 * `boxes` are the rows as laid out now, `index` the dragged row's slot, `offset` how far it is from that slot.
 */
export function reorderListPlace(boxes: readonly ReorderListBox[], index: number, offset: number): number {
  const own = boxes[index];
  if (own == null) return index;
  const top = own.top + offset;
  const bottom = top + own.height;
  const middle = (box: ReorderListBox) => box.top + box.height / 2;
  let place = index;
  for (let next = boxes[place + 1]; next != null && bottom > middle(next); next = boxes[place + 1]) place += 1;
  if (place !== index) return place;
  for (let previous = boxes[place - 1]; previous != null && top < middle(previous); previous = boxes[place - 1]) place -= 1;
  return place;
}
