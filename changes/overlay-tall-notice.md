---
bump: patch
---

**Dialog**, **AlertDialog** and **Sheet**: a notice the app focuses while the panel opens (`tabindex="-1"`) and that is taller than what scrolls now starts at its first line, whether the whole panel scrolls or only the body under a fixed header. When the whole panel scrolls, it starts under the pinned close. Before, it could open on its last lines. With a fixed header, a notice focused in the same moment the panel opens also keeps the focus.

### Consumer actions

None.
