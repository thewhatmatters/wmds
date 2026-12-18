---
bump: patch
---
**Stat: tiles that are tabs (`Stat.Tab`).**

- **Stat.Tab** (new, on **Stat**): a metric tile that selects the panel under the row. It takes the **Stat** props plus `tabValue`, `panelId` (`aria-controls`) and `id`. In a **Stat.Group** with `value` and `onValueChange`, every **Stat.Tab** joins one `tablist`, named by the group's `aria-label` and placed first in the row (on phones, the first row); plain **Stat** tiles in the same row stay outside it and are not focusable except through their own `action`.
- The tab's name is its label, value, trend and context ("Daily reach, 61.4K, +38% vs previous"); `detail` is its description. Left / Right move among the tabs only, skipping plain tiles and disabled tabs, Home / End go to the ends; selection follows focus.
- Selected: a 2px ink rule inside the tile's bottom edge, which takes no room, so two-line context and detail don't move it. Unselected: the ghost hover fill. Focus ring outside the tile.
- A button can't sit inside a tab, so a tab's `action` (the info **IconButton** `size="sm"`, 44px on touch) renders after the tablist as its own Tab stop, placed over the tile's top-end corner where a plain tile's action sits; the tab's label row keeps that corner free.
- **Stat.Group** without **Stat.Tab** children renders as before.

### Consumer actions

- None. To switch a chart from the figures above it, paste **Components/Stat → Pattern — metric tabs**.
