---
bump: patch
---
**Stat.Group: `variant="divided"` puts the metric row flush across the top of a Card, with tabs in any column.**

- **Stat.Group** `variant` (new): `grid` (default, unchanged: separate tiles with a gap) or `divided`. A `divided` row has no gap, pads each cell to the card inset (16px in a layout **Card**, from `--card-media-inset`), draws a hairline between columns and between rows (two across below lg) and a rule under the row. Set it as the first **Card.Media** of a layout **Card** with a **Card.Header**: the card's rounded corners clip it.
- In a `divided` row, a **Stat.Tab** keeps the column of its place among the children, so a plain **Stat** can sit between two tabs (Reach, Typical reach, Followers, Engagement). The tablist still holds only the tabs; Left / Right / Home / End move between them in visual order.
- In a `divided` row, the selected tab's 2px bar covers the rule under its cell, the full cell width. Unselected tabs show no bar at rest; hover and focus show the muted bar and the ghost fill.
- In a `divided` row, the keyboard focus ring is inset on a layer above the bar, and in the row's top corners it follows the card's corner radius (`--stat-group-corner`, default the card shell's), so the card never clips it.
- In a `divided` row, a loading plain **Stat** holds the same three lines as a loading **Stat.Tab**, so the placeholders line up at the loaded row's height.
- Leave each tile's `variant` out in a `divided` row; the group draws the cells.
- Without `variant`, every existing row looks and behaves as before.
- New **Pattern — metric tabs in a card**.

### Consumer actions

- PitchKit: on Insights, move the metric row into the chart card as its first **Card.Media**, pass `variant="divided"` to **Stat.Group**, drop each tile's `variant`, and put the tiles in the order you want (tabs may sit between plain tiles). Drop the row's own border, padding and loading overlay. Put `role="tabpanel"` on the **Card.Body** that holds the chart. Copy **Pattern — metric tabs in a card**. Other apps need no action.
