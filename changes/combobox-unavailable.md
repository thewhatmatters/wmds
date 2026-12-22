---
bump: patch
---
**Combobox: an unavailable state that stays focusable.**

- **Combobox** `unavailableReason`: the field can't take a pick now ("Remove a tag to add another"). The reason is the field's text (the placeholder, on the muted fill) and its description for screen readers; the field stays in the tab order (`aria-disabled`, read-only), opens no list on a click or an arrow key, takes no typing, and an open list closes. `disabled` is unchanged and wins when both are set.

### Consumer actions

- None. To use it: `unavailableReason={full ? "Remove a tag to add another" : undefined}` — **Components/Combobox → Reference — unavailable at a limit**.
