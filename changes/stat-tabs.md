---
bump: patch
---
**Stat: tiles that are tabs (`Stat.Tab`).**

- **Stat.Tab** (new, on **Stat**): a metric tile that selects the panel under the row. It takes the **Stat** props plus `tabValue`, `panelId` (`aria-controls`) and `id`. In a **Stat.Group** with `value` and `onValueChange`, every **Stat.Tab** joins one `tablist`, named by the group's `aria-label` and placed first in the row (on phones, the first row); plain **Stat** tiles in the same row stay outside it and are not focusable except through their own `action`.
- The tab's name is its label, value, trend and context ("Daily reach, 61.4K, +38% vs previous"); `detail` is its description. Left / Right move among the tabs only, skipping plain tiles and disabled tabs, Home / End go to the ends; selection follows focus.
- Every tab has a 2px bar inside the tile's bottom edge, which takes no room, so two-line context and detail don't move it: `border-control` at rest (3.36:1 on the light surface, 4.5:1 on the dark one, so an unselected tab reads as pickable), the muted ink with the ghost hover fill on hover and focus, the ink when selected. Plain tiles have none. Focus ring outside the tile.
- In a row with tabs, labels stop at two lines with an ellipsis (the whole label stays in the tab's name), every label in a visual row takes the tallest one's height so the values line up, and info buttons overhang into the tile's padding so a label gives up only 24px (the glyph and an 8px gap). Rows without tabs are unchanged.
- A button can't sit inside a tab, so a tab's `action` (the info **IconButton** `size="sm"`, 44px on touch) renders after the tablist as its own Tab stop, placed over the tile's top-end corner where a plain tile's action sits; the tab's label row keeps that corner free.
- **Stat.Group** without **Stat.Tab** children renders as before.

### Consumer actions

- None required. Keep `context` short and put a date range on its own line in `detail`: at 390px a long context line wraps mid-date.
- To switch a chart from the figures above it, paste **Components/Stat → Pattern — metric tabs**.
