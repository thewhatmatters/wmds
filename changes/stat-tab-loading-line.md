---
bump: patch
---
**Stat.Tab: the loading skeleton keeps a loaded tab's height.**

- **Stat.Tab** while `loading`: the skeleton is three lines (label, value, and the line under the value), each in the line box its text takes once loaded. A loading tab is now as tall as a loaded tab with a label, a value and one line under it (110px at `sm` instead of 74px), so a chart under the row no longer moves down when the numbers arrive. Plain **Stat** tiles load as before.

### Consumer actions

- None.
