---
bump: minor
---
**Paper, Studio and Report kit themes; kit themes on a wrapper; Geist Serif; Chart.Cartesian axis options; Chip wraps at phone width; one Tailwind build.**

- **Themes** (new): `data-theme="studio"` (deep ink page, filled cards with no stroke and a 20px corner, amber actions, marks and field; a dark theme that takes every dark value it doesn't set), `data-theme="report"` (flat white page, square surfaces ruled by a hairline instead of a shadow, ink actions, one red accent on `--color-brand` and the first chart colour, Geist Mono display at regular weight), and `data-theme="paper"` (soft's warm paper, Geist Serif display at regular weight, and a dark card — `Card tone="inverse"`, `Band tone="inverse"` — in the warm ink `#2a241c` instead of the WhatMatters navy), beside `light`, `soft` and `dark`. `soft` itself is unchanged. Same token names, so every component re-skins. See **Foundations → Themes** and CONSUMING.md → Kit themes. The Storybook Theme toolbar now lists soft, paper, studio and report.
- **Kit themes on a wrapper:** `paper`, `studio` and `report` set on any element (not only `<html>`) now work out the mixed roles again from their own values. Before, a studio `Card tone="field"` under a themed wrapper painted the light slate primary, and report hovers stepped from the slate. A kit theme owns its palette: brand-kit knobs on `:root` don't reach inside it.
- **Geist Serif** ships in `dist/files` like Geist and Geist Mono (one weight, 400; `LICENSE-geist-serif.txt` beside it) and is now the default `--font-serif`.
- **Chart.Cartesian:** `yDomain` (`"zero"` default, `"data"` to fit a level that never nears 0 such as followers, or `[min, max]`), `xTickFormat` (`(date) => string`, e.g. months as "Jul"), and `xTickValues` (explicit tick dates; pass the points' dates to label every point, last included). `resolveChartCartesianYDomain` and `ChartCartesianYDomain` are exported.
- **Chip:** a long label wraps inside the pill instead of pushing its row sideways. The chip is capped at its container's width, its height is the cluster height as a minimum (one line is unchanged), and a removable chip's label wraps instead of truncating.
- **Styles:** CONSUMING.md → Wire up styles now says to pick one entry: `theme.css` after `@import "tailwindcss"` in an app with its own Tailwind, `styles.css` only in an app without. Both at once put two utilities layers on the page, and WMDS responsive classes (`md:flex`) lose to the app's base ones (`hidden`). `wmds-check` has a new error, `styles-with-tailwind`, for this.

### Consumer actions

- If the app's CSS has `@import "tailwindcss"` and the app also imports `@thewhatmatters/wmds/styles.css`: delete the `styles.css` import and add `@import "@thewhatmatters/wmds/theme.css";` on the line after `@import "tailwindcss";`. `npx wmds-check` now fails until this is done.
- If the app points `--font-display` or `--font-family-heading` at `var(--font-serif)`: it now renders Geist Serif, which has one weight; set `--font-display-weight: 400` (or point the knob at your own serif).
- To use a kit theme, set `data-theme="paper"`, `"studio"` or `"report"` on `<html>` or the page wrapper in place of light or dark.
