---
bump: patch
---
**Dialog: scroll rules at `border-emphasized`.**

- The hairline above **Dialog.Footer** now uses `border-emphasized` (#d9d9d9 light, #404040 dark), not `border` (6% black). It still shows only while content sits below the fold.
- The hairline under the header now shows only while body content has scrolled under it, also at `border-emphasized`. Before, it was a `border` hairline that was always on and hard to see.
- With no scroll there are no rules. Rows inside the body keep `border`.

### Consumer actions

- None.
