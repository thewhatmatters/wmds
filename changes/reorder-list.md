---
bump: patch
---
**ReorderList: a list people put in their own order.**

- **ReorderList** (new), with **ReorderList.Item** and **ReorderList.Fixed**: rows of the app's own content with up and down buttons on each, and a six-dot drag handle for a mouse or trackpad (never on touch). Controlled: `order` in, `onOrderChange(order, move)` out, once per press or drop. A fixed row stays after the number of rows you give it while others move past it. Escape during a drag puts the row back and leaves the **Popover** or **Sheet** around it open. Moves are announced politely; `labels.moved` changes the words and `announce={false}` turns it off.

### Consumer actions

- None. To use it, paste **Components/ReorderList → Pattern — reorder list** or **Pattern — order in a popover**. In a panel whose side padding isn't 16px, set `--reorder-list-inset` to that padding.
