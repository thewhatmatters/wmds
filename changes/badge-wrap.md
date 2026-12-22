---
bump: patch
---
**Badge: `wrap` for long labels.**

- **Badge** `wrap` (new, off by default): a long label wraps onto more lines instead of being clipped (a place name in a narrow tile). A label that fits stays one line at the usual 16 / 20 / 24px height. Once it wraps, the corners cap at 14px, lines break at spaces and after commas, a word longer than the line breaks anywhere, and a leading icon lines up with the first line. The height follows the content, so the parent anchors it (pinned to the bottom, it grows upward). Label and icon badges only, with `mono` and `render`; not `status`, `avatar`, `count` or `iconOnly`. Badges without `wrap` are unchanged.
- New **Components/Badge → Pattern — long label that wraps** (`LocationTile`) and **Reference — wrap at 320 and 390, light and dark**.

### Consumer actions

- None. Add `wrap` to a Badge whose label can outgrow its box, and anchor it in its parent.
