---
bump: patch
---

**SegmentedControl**: the options always fit their place. When they don't (a phone at large text), the side padding goes down to 8px; if that is still too wide, the options go one per row at the full width, each at least 44px tall, inside the same control. Before, the row ran past its card and the page scrolled sideways, and a `layout="stretch"` label was cut with "…". The sliding highlight, the arrow keys, Home and End work in both shapes. **Card.Header** `end` in a band card makes room for it: the control takes the band's width under the title. Where the options fit, nothing changes.

### Consumer actions

None. In your own flex row, the element around the control needs `min-w-0` to be able to shrink.
