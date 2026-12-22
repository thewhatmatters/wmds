---
bump: patch
---
**MoreMenu: a text trigger for a choice shown in words ("Sorted by Reach").**

- **MoreMenu** `trigger="text"` with `label` (new): a ghost **Button** 44px tall (`size="md"`) showing the label and a chevron, with the focus ring. The visible `label` names the button; `aria-label` names the menu. The menu, keys (arrows, type-ahead, Escape back to the trigger) and focus are the kebab's. `trigger` defaults to `kebab`, so existing menus are unchanged. `moreMenuTriggers` and `MoreMenuTrigger` are exported.
- **MoreMenu** `triggerAppearance` (new, `trigger="text"` only): `pill` (default, the ghost pill with a chevron) or `link` — plain underlined words with no fill and no chevron, 44px tall, with one 2px focus ring drawn as an outline 2px out (no inner line at the corners); the same menu. `moreMenuTriggerAppearances` and `MoreMenuTriggerAppearance` are exported.
- **MoreMenu** items take `selected` (new): the current choice of a single-choice menu shows a check at the row's end. When any row sets it, every row is a `menuitemradio` with `aria-checked`. The menu keeps room for the check.
- **Pattern — sort menu with a text trigger** (new, `SortMenu`, the `link` appearance) and **Reference — text trigger appearances**.

### Consumer actions

- None. For "Sorted by …", copy **Components/MoreMenu → Pattern — sort menu with a text trigger**.
