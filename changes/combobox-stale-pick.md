---
bump: patch
---
**Combobox: no stale pick during a server search, a busy list, a list that opens upward, and one active row under the pointer.**

- **Combobox** with server results (`filter={false}`): a keystroke now leaves no row active (no `aria-activedescendant`) until the new results arrive or ↓ / ↑ choose one, so Enter no longer picks a row from the text before ("spring" + ↓ + "x" used to pick "Springfield"). The previous results stay on screen while the search runs. ↓ / ↑ during a search choose a row on purpose; it stays chosen if the new results still hold it. When the results arrive with no row chosen, the first row is active again, as before. A local filter is unchanged.
- While `loading`, the listbox (or the line that stands in for it) carries `aria-busy="true"`.
- The list opens above the field when it doesn't fit below and there is more room above (the last field of a dialog, or a phone keyboard taking the space below); below stays the default. It is held against the field and never runs past the visible viewport.
- Dropdown menus: the menu hook takes "no active row" (-1): Enter does nothing, and ↓ / ↑ go to the first or last row.
- **Combobox, Select, MoreMenu, Breadcrumb's folded path, and Tab's and SiteNav's More menus** (every menu built on the shared menu hook): moving the pointer over a row makes it the one active row (`aria-activedescendant` follows; in a menu whose rows take the focus, the focus follows), and only the active row is filled — rows no longer draw a second fill under the pointer, which read as two picks. Only real pointer movement counts: a list that scrolls under a still pointer (↓ / ↑ bringing the active row into view) keeps the keyboard's row, in WebKit too, and touch never activates a row. A **Dropdown.Item** used on its own, without an `active` prop, keeps its hover fill. The active row has `data-active`.

### Consumer actions

- None.
