---
bump: patch
---
**Select: opens above the trigger when it doesn't fit below, and shows the chosen option's icon.**

- **Select**: the list opens above the trigger when it doesn't fit below and there is more room above — a bar fixed to the bottom of a phone screen, a field at the bottom of a dialog. It never runs past the visible viewport (it stops above an on-screen keyboard and scrolls inside). This is the placement **Combobox** has had since 0.6.1, now shared through **Dropdown**. Keyboard and focus are unchanged: focus stays on the trigger, ↓ / ↑ move, Enter picks, Escape closes.
- **Select**: the trigger shows the selected option's `start` (its icon) before the label, as in its row. Decorative (`aria-hidden`): the label names the choice. Options without `start` show the label alone.
- **Select** `size="lg"`: the shell is a fixed 48px (`h-12`, was `min-h-12`), so the whole pill takes a press; before, only a 16px band of the trigger did.
- New **Components/Select → Pattern — theme picker in a bottom bar** (`KitThemeBar`).

### Consumer actions

- None. A Select near the bottom of the screen opens upward on its own. Drop any workaround that rendered the chosen option's icon beside a Select.
