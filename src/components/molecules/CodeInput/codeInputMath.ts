/** Pure helpers for **CodeInput** — no React, unit-tested. */

/** The fewest and most digits a code field takes. */
export const codeInputMinLength = 4;
export const codeInputMaxLength = 8;

function clampLength(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(codeInputMaxLength, Math.max(codeInputMinLength, Math.round(value)));
}

/** `length` (cells drawn) clamped to 4–8; `maxLength` (digits kept) clamped to `length`–8. */
export function resolveCodeInputLengths(
  length: number | undefined,
  maxLength: number | undefined,
): { length: number; maxLength: number } {
  const cells = clampLength(length ?? 6, 6);
  const kept = Math.max(cells, clampLength(maxLength ?? cells, cells));
  return { length: cells, maxLength: kept };
}

/** Keeps digits only ("123 456", "123-456" → "123456"), at most `maxLength` of them. */
export function normalizeCodeDigits(value: string, maxLength: number): string {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

/**
 * Where the caret lands after non-digits are stripped: the caret's offset in the raw value, less the
 * non-digits before it, capped at the kept value's length.
 */
export function caretAfterNormalize(raw: string, rawCaret: number, normalizedLength: number): number {
  const before = raw.slice(0, Math.max(0, rawCaret)).replace(/\D/g, "").length;
  return Math.min(before, normalizedLength);
}

/**
 * Splits `length` cells into groups. `groups` must add up to `length` (each at least 1); otherwise
 * the cells form one group.
 */
export function resolveCodeInputGroups(length: number, groups: readonly number[] | undefined): number[] {
  if (groups == null || groups.length === 0) return [length];
  const valid =
    groups.every((size) => Number.isInteger(size) && size >= 1) &&
    groups.reduce((sum, size) => sum + size, 0) === length;
  return valid ? [...groups] : [length];
}

/** The two rows a lone group folds into when its cells don't fit one: 6 → 3 and 3, 7 → 4 and 3. */
export function splitCodeInputGroup(size: number): [number, number] {
  const first = Math.ceil(size / 2);
  return [first, size - first];
}

/**
 * The cells a selection covers. A collapsed caret marks one cell (the next digit's, or the last cell
 * once the code is full); a range marks every cell it spans.
 */
export function activeCodeCells(
  selectionStart: number,
  selectionEnd: number,
  length: number,
): { start: number; end: number } {
  const start = Math.min(Math.max(0, selectionStart), length - 1);
  if (selectionEnd > selectionStart) {
    return { start, end: Math.min(Math.max(start + 1, selectionEnd), length) };
  }
  return { start, end: start + 1 };
}

/**
 * True when an edit leaves a complete code that is new: `length` or more digits whose first `length`
 * differ from before. Typing a 7th digit after a complete 6 is not a new code; replacing the code is.
 */
export function completesCode(previous: string, next: string, length: number): boolean {
  return next.length >= length && (previous.length < length || next.slice(0, length) !== previous.slice(0, length));
}
