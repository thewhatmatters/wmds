---
bump: patch
---
**Chart.Legend: a dot for the key of the pins in high contrast.**

- **`pinsKey: true`** on a series entry (also an option of **`chartBarSeriesEntry`**) says that a legend entry is the key of the chart's pins ("Pins mark the day you posted"). In forced colours (Windows high contrast) its key is an 8px dot in the text colour, in the same 8px box, so it differs from the bars' grey square and nothing in the row moves. In every other mode, and without the field, the legend is as it was.

### Consumer actions

- A legend with a key for the pins: add `pinsKey: true` to that entry.
