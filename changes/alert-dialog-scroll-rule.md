---
bump: patch
---
**AlertDialog shows when more text follows.**

- **AlertDialog** has **Dialog**'s hairline above its buttons while text sits under them. It goes at the end of the text, and there is none when everything fits. Nothing moves: size, padding and focus are as they were.
- **Dialog**: the hairline above the footer comes back when content is added, or the window gets lower, while the body is scrolled to its end. Before, it waited for the next scroll.

### Consumer actions

- None.
