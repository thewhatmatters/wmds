---
bump: minor
---
**Chart.Cartesian: post pins over bars, and a callout that keeps the standout day's tooltip open.**

Both opt-in; a chart that sets neither draws exactly as before.

- **Pins** — `pin(point)` on a bar chart returns `{ src, alt, count, type }` (or `null`) for a day you posted. On days 28px wide and more: a 24px picture in a 2px surface ring, 4px above the bar, with a count **Badge** from 2 posts. On narrower days (30 days on a phone, weekly bars): a 6px dot. A missing or failed picture shows the post type's Lucide glyph (`type`: `image` — the default, `video`, `carousel`, `text`) on a grey square. Pins are not tab stops and screen readers skip them: say the posts in `pointLabel`. Whenever `pin` is set the plot keeps the pin row free above its top value (34px for pictures, 10px for dots), so nothing moves while pins or pictures arrive. A bar's tooltip now opens above its pin. `pinMode` `"auto"` (default, as above) or `"dot"`: always the 6px dot whatever the width (weekly bars over 90 days or a year), keeping only the dot's pin row free.
- **Callout** — `calloutIndex` (an index in `data`) keeps that day's tooltip open as a callout: beside its bar on the side with more room, never over that bar, at the height that covers the fewest pins; when neither side fits, entirely above the bar and clear of every bar, shifted to stay inside the plot; when that does not fit either (the tallest bar on a narrow chart), no callout. Hovering, focusing or tapping another bar replaces it with that bar's tooltip; it comes back when the tooltip closes. `calloutMinWidth` (default 640px of chart) turns it off on narrower charts, so phones show none. `calloutContent(point)` gives the callout its own content (a thumbnail, a caption, a line) in place of the whole panel body — no date header, no series rows — placed by its measured size under the same rules; hovering or focusing any bar, the standout included, still shows the full tooltip; return `null` for no callout. Screen readers skip it: put what it says in text by the chart.
- New **Components/Chart → Pattern — daily bars with post pins**, **Reference — post pins on a phone**, **Reference — post pins on a phone, 7 days** and **Reference — callout near the edges** and **Reference — callout with its own content** and **Reference — weekly bars with dot pins**.
- New exports: `chartCartesianCalloutPlacement`, `chartCartesianPinMode` (with an optional `"auto"` / `"dot"`), `chartCartesianPinModes`, `chartCartesianPinPictureMinSlot`, `chartCartesianPinReserve` and `chartCartesianPinTypes`; types `ChartCartesianPin`, `ChartCartesianPinMode`, `ChartCartesianPinModeOption`, `ChartCartesianPinType`, `ChartCartesianCalloutPlacement`, `ChartCartesianCalloutSide` and `ChartCartesianRect`.

### Consumer actions

- None. For pins and a callout on daily bars, copy **Pattern — daily bars with post pins**.
