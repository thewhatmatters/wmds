---
bump: patch
---
**Stat.Group: `variant="divided"` puts the metric row flush across the top of a Card, with tabs in any column; Stat: `contextTone` and `size="xl"`.**

- **Stat.Group** `variant` (new): `grid` (default, unchanged: separate tiles with a gap) or `divided`. A `divided` row has no gap, pads each cell to the card inset (16px in a layout **Card**, from `--card-media-inset`), draws a hairline between columns and between rows (two across below lg) and a rule under the row. Set it as the first **Card.Media** of a layout **Card** with a **Card.Header**: the card's rounded corners clip it.
- In a `divided` row, a **Stat.Tab** keeps the column of its place among the children, so a plain **Stat** can sit between two tabs (Reach, Typical reach, Followers, Engagement). The tablist still holds only the tabs; Left / Right / Home / End move between them in visual order.
- In a `divided` row, the selected tab's 3px ink bar covers the rule under its cell, the full cell width. Unselected tabs show no bar at rest; hover and focus show the muted bar and the ghost fill. Plain tiles look the same as tabs but take no hover fill, keep the default cursor, show no bar and are not Tab stops.
- In a `divided` row, every cell's `action` (an info **IconButton** `size="sm"`: a 16px glyph, 44px on touch) sits in the cell's top-end corner inside its padding and follows `--stat-divided-inset`. It is its own Tab stop, outside a tab's name; for a plain tile it is the only one. After the tablist, the info buttons take focus in the cells' visual order. Its touch area stays inside its cell and the card.
- In a `divided` row, Down and Up move between the tabs too (next and previous, as Right and Left), for the two-by-two row below lg.
- **Stat** and **Stat.Tab** `size="xl"` (new): the display face at 28px on phones up to 40px from 1280px, with the `lg` label and layout. Existing sizes are unchanged.
- In a `divided` row, the keyboard focus ring is inset on a layer above the bar, and in the row's top corners it follows the card's corner radius (`--stat-group-corner`, default the card shell's), so the card never clips it.
- In a `divided` row, a loading plain **Stat** holds the same three lines as a loading **Stat.Tab**, so the placeholders line up at the loaded row's height.
- `--stat-divided-inset` (new knob): the cell inset of a `divided` row, default `--card-media-inset` (16px in a layout **Card**). Set it on **Stat.Group**, for example `className="lg:[--stat-divided-inset:1.5rem]"`; the hairlines, the bar, the focus ring and the loading lines follow the cell.
- **Stat** and **Stat.Tab** `contextTone` (new, default `neutral`): the ink of the `context` line — `neutral` (the muted caption, as before), `success` or `destructive`, the names of **Badge** `variant`. Set it by what the change means, not by its direction (a fall can be `neutral`). Both inks keep at least 4.5:1 on the card surface and under the hover fill, in light and dark. Colour is never the only signal: keep the sign in the text ("+38%", "−0.4 pts"); names and descriptions are unchanged.
- Leave each tile's `variant` out in a `divided` row; the group draws the cells.
- Without `variant`, every existing row looks and behaves as before.
- New **Pattern — metric tabs in a card**.

### Consumer actions

- PitchKit: on Insights, move the metric row into the chart card as its first **Card.Media**, pass `variant="divided"` to **Stat.Group**, drop each tile's `variant`, and put the tiles in the order you want (tabs may sit between plain tiles). Drop the row's own border, padding and loading overlay. Put `role="tabpanel"` on the **Card.Body** that holds the chart. Use `size="xl"` for the figures and pass each info button as the tile's `action`. Set `contextTone="success"` on the rises (+38% vs previous, +9%, +612); a fall or no change, such as the engagement change, stays `neutral` (PitchKit never colours a fall red, so it doesn't use `destructive`). For the target's 24px inset on desktop, add `className="lg:[--stat-divided-inset:1.5rem]"` to **Stat.Group**. Copy **Pattern — metric tabs in a card**. Other apps need no action.
