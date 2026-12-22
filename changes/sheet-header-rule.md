---
bump: patch
---
**Sheet and the phone Popover: the line under the header can wait for scrolling.**

- **Sheet.Content** `headerRule`: `always` (default, as before) or `scrolled` — no line under the header at rest; it comes back, full width and in `border-emphasized`, while content is scrolled under the header. Nothing moves when it shows. The content starts 12px under the header's text, or under the close button's 44px tap area when that ends lower. Use it when the content starts with a line of its own, so the two don't stack.
- **Popover.Content** `headerRule`: the same option for the bottom sheet `phone="sheet"` opens. The anchored panel has no header line and is unchanged.

### Consumer actions

- None.
