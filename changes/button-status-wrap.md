---
bump: patch
---

**Button** `wrap` now works with `status` and `statusLabels`: when the button is narrow (a phone at 200% text) the side padding gives way and every status label wraps between words, and the button keeps one size through all of them. When a word does not fit beside the spinner, check or cross, the glyph is alone and centred; the words stay in the button's name and are announced, and they no longer make the resting button taller. Before, the label stayed on one line and was cut at both ends. In a button wide enough for its labels, and without `wrap`, nothing changes.

### Consumer actions

Add `wrap` to a status button that fills a narrow column, such as a sign-in form's main button.
