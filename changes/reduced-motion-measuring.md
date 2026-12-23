---
bump: patch
---
**Stat and Tab: right place and right number of tabs in apps with a reduced-motion rule of their own.** Only apps whose own CSS shortens every transition under "reduce motion" (`* { transition-duration: 0.01ms !important; }`) had these faults; without such a rule nothing changes, and no transition people see is gone.

- **Stat.Group** `variant="divided"`: in a narrow row at large text, a tab's info button could land over the end of the label's last word or 14px too far along. It is in its place.
- **Tab**: after a change of text size the row could show too many or too few tabs beside **More**. It shows the tabs that fit.
- **Tab** in a column that takes its width from the tabs: **More** could flash for a moment when the window or the text grew. It doesn't.

### Consumer actions

- **None.**
