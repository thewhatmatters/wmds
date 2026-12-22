---
bump: patch
---
**Badge: a 24px icon chip with a name and a hover tooltip, for a post's type over its photo.**

- **Badge** `iconOnly` `size="md"` is a 24px circle with a 14px glyph. `sm` (the default) stays the 22px circle with a 12px glyph, so **TaskRows**, **Notice**, **Toast** and **SelectableCard** look the same.
- **Badge** `iconOnly` now takes `emphasis`: `surface` is the rank pill's fill (surface, ink glyph, no edge). The default `solid` is unchanged.
- **Badge** `label` names an icon-only badge: `role="img"` with `aria-label`, the glyph stays hidden. Without `label` it stays decorative (`aria-hidden`), as before.
- **Badge** `tooltip` (with `iconOnly` and `label`) shows the label in a **Tooltip** for a mouse: below the chip, end-aligned, no arrow, after the **Tooltip.Provider** delay. It adds no tab stop, never opens on touch, and screen readers hear the name once. `tooltip={{ side, align, arrow }}` moves it.
- **Badge** forwards its ref and DOM props (`data-*`, `aria-*`, pointer handlers, `title`) on every pattern, so it can be a **Tooltip.Trigger** `render` target.
- **Tooltip** `repeatsTriggerName`: for a tip that repeats the trigger's own name, the trigger gets no `aria-describedby` and the popup is hidden from screen readers.
- New **Components/Badge → Pattern — icon only over a photo with tooltip** (`PostTypeTiles`) and **Reference — icon only over photos at 390, light and dark**.

Patch, not minor: every new prop is opt-in and no existing Badge or Tooltip renders differently (checked against every Badge, TaskRows, Notice, Toast, SelectableCard and Tooltip story, light and dark).

### Consumer actions

- None. To show a post's type over its photo, copy **Components/Badge → Pattern — icon only over a photo with tooltip**.
