export type ComboboxFilterOption = {
  label: string;
  /** Extra words that match but aren't shown (a category, a former name). */
  keywords?: readonly string[];
};

/** Rank of a match: lower comes first. `null` means no match. */
function matchRank(text: string, query: string): number | null {
  const haystack = text.toLowerCase();
  if (haystack.startsWith(query)) return 0;
  if (haystack.split(/[\s\-_/]+/).some((word) => word.startsWith(query))) return 1;
  if (haystack.includes(query)) return 2;
  return null;
}

/**
 * Default **Combobox** filter, case-insensitive: labels that start with the query, then labels with a
 * word that starts with it, then labels that contain it; keywords match after labels. Options keep
 * their given order within a rank. An empty query returns every option.
 */
export function filterComboboxOptions<T extends ComboboxFilterOption>(options: readonly T[], query: string): T[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return [...options];

  const ranked: Array<{ option: T; rank: number; index: number }> = [];
  options.forEach((option, index) => {
    const labelRank = matchRank(option.label, needle);
    const keywordRanks = (option.keywords ?? []).map((keyword) => matchRank(keyword, needle)).filter((rank) => rank != null);
    const rank = labelRank ?? (keywordRanks.length > 0 ? 3 + Math.min(...keywordRanks) : null);
    if (rank != null) ranked.push({ option, rank, index });
  });
  ranked.sort((a, b) => a.rank - b.rank || a.index - b.index);
  return ranked.map((entry) => entry.option);
}

/** What the polite live region says after the list changes. */
export function comboboxResultsMessage(total: number, shown: number, emptyText: string): string {
  if (total === 0) return emptyText;
  const noun = total === 1 ? "result" : "results";
  if (shown < total) return `${total.toLocaleString("en-US")} ${noun}, first ${shown} shown. Keep typing to narrow.`;
  return `${total.toLocaleString("en-US")} ${noun}`;
}

/**
 * The row a **Combobox** list with a `pinned` option makes active when its text changes. Typed text: the
 * first enabled match that is not pinned, else the first enabled pinned row (nothing matched). No text:
 * the picked row (`pickedIndex`), else the first enabled row — what a list without a pinned row does.
 * `-1` when no row can be active.
 */
export function comboboxPinnedActiveIndex(
  rows: readonly { pinned?: boolean; disabled?: boolean; unavailable?: boolean }[],
  typed: boolean,
  pickedIndex: number,
): number {
  const pickable = (row: { disabled?: boolean; unavailable?: boolean } | undefined) =>
    row != null && row.disabled !== true && row.unavailable !== true;
  if (!typed) {
    if (pickedIndex >= 0 && pickable(rows[pickedIndex])) return pickedIndex;
    return rows.findIndex(pickable);
  }
  const match = rows.findIndex((row) => row.pinned !== true && pickable(row));
  if (match >= 0) return match;
  return rows.findIndex((row) => row.pinned === true && pickable(row));
}

/**
 * The row a new search highlights: the first that a pick can take — not `disabled`, not `unavailable`
 * (an "Added" tag). `-1` when there is none, so Enter picks nothing.
 */
export function comboboxFirstPickableIndex(rows: readonly { disabled?: boolean; unavailable?: boolean }[]): number {
  return rows.findIndex((row) => row.disabled !== true && row.unavailable !== true);
}

/**
 * `listHeight="lg"`: the list's height when its rows don't all fit in `maxHeight` — cut through the middle
 * of the last row that shows, so the list plainly goes on. `rows` are the row boxes' tops and heights from
 * the top of the scrolling content; `chrome` is what sits outside them (padding and border).
 */
export function comboboxPeekHeightFor(
  rows: readonly { top: number; height: number }[],
  maxHeight: number,
  contentHeight: number,
  chrome: number,
): number {
  if (contentHeight <= maxHeight) return maxHeight;
  let height = maxHeight;
  for (const row of rows) {
    const half = row.top + row.height / 2 + chrome;
    if (half > maxHeight) break;
    height = half;
  }
  return Math.floor(height);
}

/** On a phone a list that goes on aims to end halfway through this row (six and a half rows show). */
const phonePeekRow = 6;

/**
 * Below 640px, both `listHeight`s: as tall as six and a half rows, within `room` (from the field to the edge of the
 * visible screen), and never ending on a whole row while there is more, so the list plainly goes on. With at most that
 * much content the list shows all of it. `chrome` also counts what covers the list's end (the "N more" line).
 */
export function comboboxPhoneHeightFor(
  rows: readonly { top: number; height: number }[],
  room: number,
  contentHeight: number,
  chrome: number,
): number {
  const last = rows[phonePeekRow];
  const aim = last != null ? Math.floor(last.top + last.height / 2 + chrome) : contentHeight;
  // Never cut the first row: with room for less than one and a half rows the list takes the room there is.
  const second = rows[1];
  if (contentHeight > room && (second == null || second.top + second.height / 2 + chrome > room)) return room;
  return comboboxPeekHeightFor(rows, Math.min(room, aim), contentHeight, chrome);
}

/**
 * Whether the "N more" line can stay over the list's end: at `height` (borders included) the tallest row still shows
 * whole above it. When it can't (320px at 200% text) the line stands after the last row. It reads only heights that are
 * the same with the line in either place, so the answer never changes itself back.
 */
export function comboboxMoreLineSticks(rows: readonly { top: number; height: number }[], height: number, line: number): boolean {
  const tallest = Math.max(0, ...rows.map((row) => row.height));
  return height - 2 - (rows[0]?.top ?? 0) - line >= tallest;
}
