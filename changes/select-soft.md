---
bump: patch
---
**Select: `appearance="soft"`; menu panels get a clear edge.**

- **Select** `appearance`: `outline` (default, unchanged) or `soft` — a filled pill on the muted surface with no border, no shadow and no chevron, for a theme picker in a phone's bottom bar. The selected option's icon still leads the label. It is still a listbox trigger (`aria-haspopup="listbox"`, `aria-expanded`), 44px tall at `md`, and keyboard focus draws the inset focus ring (3:1 on the fill and on the surface around it, light and dark). Native mode drops the chevron too. `selectAppearances` and `SelectAppearance` are exported.
- **Dropdown** menu panels (**Select**, **Combobox**, **MoreMenu**, **Breadcrumb**'s collapsed path): the edge is now the control border (`border-border-control`, 3:1 on the surface in every theme) under the same soft shadow. Before, it was the near-white elevation edge, so a menu opened over a white card had no visible edge and card text ran into it. This came from WMDS, not a kit theme: `data-theme="pitchkit"` does not change the menu tokens.
- New **Components/Select → Pattern — soft theme picker in a bottom bar**, **Reference — soft beside outline** and **Reference — menu over a white card**.

### Consumer actions

- PitchKit's phone theme bar: set `appearance="soft"` on its **Select**, or re-copy **Pattern — soft theme picker in a bottom bar** (`KitThemeBar`).
- Menus now draw a darker 1px edge. Nothing to change, unless an app re-styled the panel's border with `className`.
