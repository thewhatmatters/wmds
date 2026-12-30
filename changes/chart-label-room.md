---
bump: patch
---
**Charts: long numbers at the left are whole at every text size.**

- **Chart.Cartesian** (fixed, in every app): numbers at the left wider than the chart's margin, such as 10,010 or 1,204,000, were cut at normal text size. The plot now starts far enough in for the widest one, as it already did at larger text, and takes three fifths of the chart at most for it. A chart whose numbers fit keeps its margin and does not change.
- **Chart.Cartesian** without `yTickFormat`: where two short numbers read the same ("10K" for 10,010 and 10,020), they take just enough decimals to differ ("10.01K", "10.02K"). Numbers that differed already do not change, and neither does an app's own `yTickFormat`.
- In Firefox at larger text the plot starts 4px further out, as in the other browsers.

### Consumer actions

- None. An app that shortened its `yTickFormat` only to keep long numbers from being cut can pass them in full.
