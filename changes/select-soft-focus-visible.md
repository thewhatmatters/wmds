---
bump: patch
---
**Select `appearance="soft"`: the focus ring shows on keyboard focus only.**

- The soft trigger drew its 2px inset ring whenever it had focus or its menu was open, so a tap or click showed a ring that read as a selected state. It now follows `:focus-visible`: on Tab or arrow-key focus, not on a tap or click. `outline` (the default) is unchanged.

### Consumer actions

None.
