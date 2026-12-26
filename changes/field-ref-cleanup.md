---
bump: patch
---
**Input, TextArea: a `ref` function's cleanup runs.**

- In React 19 a `ref` function may return a cleanup. **Input** never ran it, and called the function with `null` instead. Now the cleanup runs once when the field goes, and the function isn't called with `null`. Ref objects, and ref functions that return nothing (called with `null`), work as before. **TextArea** already ran the cleanup and still does, now through the same code.

### Consumer actions

- None.
