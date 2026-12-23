---
bump: patch
---

**Button** `wrap` now works with `status` and `statusLabels`: when the button is narrow (a phone at 200% text) the side padding gives way and every status label wraps between words, and the button keeps one size through all of them. Before, the label stayed on one line and was cut at both ends. In a button wide enough for its labels, and without `wrap`, nothing changes.

### Consumer actions

Add `wrap` to a status button that fills a narrow column, such as a sign-in form's main button.
