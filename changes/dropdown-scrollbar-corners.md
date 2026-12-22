---
bump: patch
---
**Dropdown panels: a scrollbar keeps the panel's rounded corners.**

- **Dropdown.Menu**, **Select**, **Combobox**, **MoreMenu**, **Breadcrumb**'s folded path and the **Tab** / **SiteNav** More menu: with scrollbars always shown (macOS "Show scroll bars: Always", Windows, Linux), a long list drew its scrollbar square past the panel's top and bottom corners. The panel is now two elements: an outer panel (edge, corners, fill, shadow, position and max height; `data-dropdown-panel`) that clips, around the list that scrolls and keeps the `listbox` / `menu` role, its name, `id`, and the 2px inset. The panel's size, shadow and row positions are unchanged, and a list that doesn't scroll looks the same.
- **Dropdown.Menu**: `className` and `style` land on the outer panel; every other prop (`id`, `ref`, `role`, names, handlers, `data-*`) stays on the `ul`.

### Consumer actions

- None. A test or style that read the menu's fill, edge, corners or shadow from the `listbox` / `menu` element reads them from its `[data-dropdown-panel]` ancestor now.
