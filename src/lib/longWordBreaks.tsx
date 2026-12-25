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
 * Text in which a long word (a handle, an address) that doesn't fit on a line breaks after a dot or an underscore, not in
 * the middle of a word. A word that does fit stays whole and moves to the next line, as without this: that is what the
 * box around it is for; `text-pretty` there keeps a short end ("tx") off a line of its own. The text, its accessible name and what is copied stay the same (`<wbr>` holds no character).
 * Anything but a string is returned as it is.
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
      <span key={index} className="inline-block max-w-full text-pretty">
        {parts[index]!.map((part, place) => (
          <Fragment key={place}>
            {place > 0 ? <wbr /> : null}
            {part}
          </Fragment>
        ))}
      </span>
    ),
  );
}
