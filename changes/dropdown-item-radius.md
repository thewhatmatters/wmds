---
bump: patch
---
**Dropdown: menu rows follow the surface radius knob.**

- **Dropdown** (fix): a menu row's hover, keyboard and selected highlight had a fixed 14px corner, so apps that set `--radius-surface` (square looks such as `data-look="terminal"`) still got rounded rows inside a square menu. The row now takes the menu's radius minus its 2px inset: 14px at the default 16px, as before, and 0 when the surface knob is 0. Reaches **Select**, **MoreMenu**, **Breadcrumb**'s folded menu and anything else built on **Dropdown.Menu**.

### Consumer actions

- None.
