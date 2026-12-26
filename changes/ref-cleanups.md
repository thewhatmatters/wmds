---
bump: patch
---
**CodeInput, CopyField, Checkbox, ChatDock.Gate, VideoPlayer (`playRef`): a ref function's cleanup runs.**

- In React 19 a ref function may return a cleanup. These five never ran it, and called the function with `null` instead, as **Input** did before 0.11.13. Now the cleanup runs once when the element goes. Ref objects, and ref functions that return nothing (called with `null`), work as before.

### Consumer actions

- None.
