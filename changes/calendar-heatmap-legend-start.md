---
bump: patch
---

**Chart.CalendarHeatmap** takes `legendStart`: a line of text at the start of the legend's line, with the legend at its end. The legend goes under the text when both don't fit, and below 768px the text sits under the legend. Without it nothing changes.

### Consumer actions

None needed. An app that moves the legend with a class (`md:contents md:[&>[role=group]]:order-1` around the chart) can drop the class and its wrapper and pass the text as `legendStart`. The text is caption size and muted; pass a `<span>` with your own type class to keep another size.
