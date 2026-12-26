import { Fragment, type ReactNode } from "react";

/** A shorter word fits on a line, also at 200% text on a phone: it is left as it is. */
const leastLength = 12;

/** "@the.sunday_club" in parts that end in their dot or underscore; one part when there is no place to break. */
function wordParts(word: string): string[] {
  const parts = word.match(/[^._]+[._]*|[._]+/g) ?? [word];
  // Not after "@_": a part needs a letter or a number.
  while (parts.length > 1 && !/[\p{L}\p{N}]/u.test(parts[0]!)) parts.splice(0, 2, parts[0]! + parts[1]!);
  return parts;
}

/**
 * Text in which a long word (a handle, an address) can break after each dot and underscore, so it is not cut in the
 * middle of a word while a part of it fits on the line. The words around it stay on the same lines as its parts. The
 * text, its accessible name and what is copied stay the same (`<wbr>` holds no character). Anything but a string is
 * returned as it is, and so is a string without such a word.
 */
export function longWordBreaks(text: ReactNode): ReactNode {
  if (typeof text !== "string") return text;
  const words = text.split(/(\s+)/);
  const parts = words.map((word) => (word.length < leastLength ? [word] : wordParts(word)));
  if (parts.every((word) => word.length === 1)) return text;
  return words.map((word, index) =>
    parts[index]!.length === 1 ? (
      word
    ) : (
      <Fragment key={index}>
        {parts[index]!.map((part, place) => (
          <Fragment key={place}>
            {place > 0 ? <wbr /> : null}
            {part}
          </Fragment>
        ))}
      </Fragment>
    ),
  );
}

/**
 * A long word with such places among other words. There `text-wrap: pretty` would break the handle, though it fits on the
 * line, to even out the lines: that text wraps plainly. A handle alone keeps `pretty`, so a short end ("tx") isn't left
 * on a line of its own.
 */
export function breaksAmongWords(text: ReactNode): boolean {
  return typeof text === "string" && /\s/.test(text.trim()) && longWordBreaks(text) !== text;
}
