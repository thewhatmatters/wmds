---
bump: patch
---
**Stat.Group `variant="divided"`: a tab's info button is in its place with "reduce motion" on.** In a narrow row at large text, where the button follows the label's last word, it could land over the end of the word or 14px too far along. This happened in apps whose reduced-motion CSS shortens every transition (`* { transition-duration: 0.01ms !important; }`). With motion on nothing changes.

### Consumer actions

- **None.**
