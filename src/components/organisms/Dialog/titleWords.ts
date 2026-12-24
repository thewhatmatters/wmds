/** What a line may break between on its own: spaces, hyphens, dashes, slashes, and scripts written without spaces. */
const wordPattern =
  /[^\s\-\u2010-\u2015/\u00ad\u200b\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]+/gu;

/** `NodeFilter.SHOW_TEXT`. As a number: an app's test setup on jsdom often has no global `NodeFilter`. */
const showText = 4;

/** The words of a title, with where each starts and ends. */
export function titleWords(text: string): { start: number; end: number }[] {
  return [...text.matchAll(wordPattern)].map((match) => ({ start: match.index, end: match.index + match[0].length }));
}

/** The width the title's words have: without the room its focus ring takes at the sides. */
export function titleRoom(title: HTMLElement): number {
  const { paddingLeft, paddingRight } = getComputedStyle(title);
  return title.clientWidth - (parseFloat(paddingLeft) || 0) - (parseFloat(paddingRight) || 0);
}

/**
 * Whether a word of the title breaks, or runs out of its column, as it is laid out now, and would be whole in `room`
 * (px). A word too long for `room` as well doesn't count: more width would not keep it whole.
 */
export function titleWordNeedsRoom(title: HTMLElement, room: number): boolean {
  // The panel scales in: sizes on screen are a little under the layout's.
  const scale = title.offsetWidth > 0 ? title.getBoundingClientRect().width / title.offsetWidth : 1;
  const own = titleRoom(title);
  const range = document.createRange();
  const texts = document.createTreeWalker(title, showText);
  for (let node = texts.nextNode(); node != null; node = texts.nextNode()) {
    for (const { start, end } of titleWords(node.textContent ?? "")) {
      range.setStart(node, start);
      range.setEnd(node, end);
      const pieces = [...(range.getClientRects?.() ?? [])].filter((piece) => piece.width > 0);
      const lines = new Set(pieces.map((piece) => Math.round(piece.top)));
      const width = pieces.reduce((sum, piece) => sum + piece.width, 0) / scale;
      if ((lines.size > 1 || width > own + 1) && width <= room) return true;
    }
  }
  return false;
}
