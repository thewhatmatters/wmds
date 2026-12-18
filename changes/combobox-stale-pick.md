---
bump: patch
---
**Combobox: no stale pick during a server search, a busy list, and a list that opens upward.**

- **Combobox** with server results (`filter={false}`): a keystroke now leaves no row active (no `aria-activedescendant`) until the new results arrive or ↓ / ↑ choose one, so Enter no longer picks a row from the text before ("spring" + ↓ + "x" used to pick "Springfield"). The previous results stay on screen while the search runs. ↓ / ↑ during a search choose a row on purpose; it stays chosen if the new results still hold it. When the results arrive with no row chosen, the first row is active again, as before. A local filter is unchanged.
- While `loading`, the listbox (or the line that stands in for it) carries `aria-busy="true"`.
- The list opens above the field when it doesn't fit below and there is more room above (the last field of a dialog, or a phone keyboard taking the space below); below stays the default. It is held against the field and never runs past the visible viewport.
- Dropdown menus: the menu hook takes "no active row" (-1): Enter does nothing, and ↓ / ↑ go to the first or last row.

### Consumer actions

- None.
