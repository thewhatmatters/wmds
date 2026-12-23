/** Scripts whose letters stand apart, so an element around the last one leaves the word as it was drawn (not Arabic). */
const letter = "[\\p{Script=Latin}\\p{Script=Greek}\\p{Script=Cyrillic}\\p{N}]\\p{M}*";
const longEnd = new RegExp(`^([\\s\\S]*\\S{6,})(${letter}[\\p{P}\\p{S}]*)$`, "u");

/**
 * A band title that ends in a word of seven letters or more, which a very narrow card may have to break: the text up to its
 * last letter, and that letter with any mark after it. `null` for any other title.
 */
export function splitLongTitleEnd(title: string): [string, string] | null {
  const match = longEnd.exec(title);
  return match != null ? [match[1]!, match[2]!] : null;
}
