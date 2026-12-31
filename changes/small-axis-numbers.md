---
bump: patch
---
**Charts: small numbers at the left are right.**

- **Chart.Cartesian** without `yTickFormat` (fixed, in every app): numbers under 10,000 were rounded to whole ones, so counts up to 1 said "0 0 0 1 1 1" and a rate up to 1 did too. When every value drawn is a whole number, references included, only whole numbers now get a label ("0", "1"), and the grid lines between them go in the charts where labels were wrong. When a value has decimals, each label says its line: "0", "0.2", "0.4".
- Charts whose labels were right keep their labels and lines, and so does a chart with its own `yTickFormat`.

### Consumer actions

- None.
