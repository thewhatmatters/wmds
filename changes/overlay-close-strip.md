---
bump: patch
---

**Dialog**, **AlertDialog** and **Sheet**: the close never covers text. When the title and the buttons leave the body too little room, the whole panel scrolls (a phone at 200% text, a window about 300px high or less at normal text size). The close then has a strip of its own at the top: only the button, with 8px over and under it, the same height at any text size, on the panel's own surface. The title starts under it, and nothing scrolls under the button. Before, the button lay over the text and hid the ends of words. Tab and Shift+Tab never put a field under it, and a notice that is taller than the panel starts just below it. At any one size an open panel keeps one layout, at every text size, and the layout is the same with a scrollbar that takes room (Windows, a Mac with a mouse) as without. Panels with a fixed header are unchanged.

### Consumer actions

None.
