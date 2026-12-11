---
bump: patch
---
**Studio and Report kit themes; Chip wraps at phone width.**

- **Themes** (new): `data-theme="studio"` (deep ink page, filled cards with no stroke and a 20px corner, amber actions, marks and field; a dark theme that takes every dark value it doesn't set) and `data-theme="report"` (flat white page, square surfaces ruled by a hairline instead of a shadow, ink actions, one red accent on `--color-brand` and the first chart colour, Geist Mono display at regular weight), beside `light`, `soft` and `dark`. Same token names, so every component re-skins. See **Foundations → Themes** and CONSUMING.md → Kit themes. The Storybook Theme toolbar now lists soft, studio and report.
- **Chip:** a long label wraps inside the pill instead of pushing its row sideways. The chip is capped at its container's width, its height is the cluster height as a minimum (one line is unchanged), and a removable chip's label wraps instead of truncating.

### Consumer actions

- None. To use a kit theme, set `data-theme="studio"` or `data-theme="report"` on `<html>` (or a wrapper) in place of light or dark.
