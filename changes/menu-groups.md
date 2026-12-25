---
bump: patch
---
**MoreMenu: several accounts in the avatar menu.**

- **MoreMenu** `groups` (new, in place of `items`): rows in groups, each with an optional small `label` and a hairline between them. A row with `selected` (`true` or `false`) is a choice, spoken as checked or not; a row without it is an action, also in the same group. New type `MoreMenuGroup`.
- **MoreMenu** rows take `description`, a second line that wraps and is read with the label, and `disabledReason`: with `disabled`, the arrows stop on the row, a **Tooltip** says why on hover, focus and a tap, and the menu stays open. A `disabled` row without a reason is skipped, as before.
- **MoreMenu** `avatar.label` (new): the open account's name and an arrow beside the picture. It is cut with "…" when there is little room and goes when there is less.
- **MoreMenu** menus are as tall as their rows while the window has the room, in place of 240px at most. A menu of up to five rows looks the same at normal text size; a longer one, or one at larger text, shows more rows before it scrolls.
- **MoreMenu** opens on the checked row when there is one (`selected`), by keyboard and by pointer, and brings it into view. It opened on the first row, so Enter twice on the button could change the choice. Without a checked row nothing changes.
- **MoreMenu** menus that don't fit the window end in the middle of a row, so it shows that there is more. In a very low window the menu covers its button to show one whole row.
- **MoreMenu**, **Tab** More, **Breadcrumb** and **SiteNav** More: in a menu that scrolls, the arrow keys now bring the active row into view. It could be out of sight.
- **Dropdown.Item** takes `description` too.
- New: **Components/MoreMenu → Pattern — account switcher in the avatar menu**.

### Consumer actions

- None. To use the switcher, paste its pattern; give the flex parents of the avatar button `min-w-0`, and put the whole name in `aria-label`.
