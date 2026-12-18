/**
 * "Last refreshed" time in US Central (America/Chicago). Intl applies daylight saving from the
 * tz database, so a January time reads UTC−6 and a July time UTC−5 with no offset hard-coded here.
 */
const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

/** `2026-12-17T22:34:00.000Z` → `December 17, 2026, 4:34 PM CT`. */
export function formatCentral(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) throw new Error(`Not a date: ${iso}`);
  const part = Object.fromEntries(partsFormatter.formatToParts(date).map((p) => [p.type, p.value]));
  return `${part.month} ${part.day}, ${part.year}, ${part.hour}:${part.minute} ${part.dayPeriod.toUpperCase()} CT`;
}

/** ISO date (YYYY-MM-DD) of an ISO time, in US Central. */
export function centralDay(iso) {
  const date = new Date(iso);
  const part = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return `${part.year}-${part.month}-${part.day}`;
}
