---
bump: patch
---
**AlertDialog shows when there is more text.**

- **AlertDialog** has **Dialog**'s hairlines while its text scrolls: above the buttons while text sits under them, and under the title while text has scrolled under it. There are none when everything fits. Nothing moves: size, padding and focus are as they were.
- **Dialog**: the hairline above the footer comes back when content is added, or the window gets lower, while the body is scrolled to its end. Before, it waited for the next scroll.

### Consumer actions

- None.
