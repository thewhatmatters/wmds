---
bump: patch
---
**Charts: the short numbers at the left say exactly the value of their line.**

- **Chart.Cartesian** without `yTickFormat` (fixed, in every app): numbers from 10,000 were rounded to one decimal when they still differed, so the line at 10,050 said "10.1K" and the one at 10,005 "10.01K". Each now takes the decimals its own value needs and no more: "10K", "10.05K", "10.005K". The plot makes room for them as before. Numbers that were exact already do not change, and neither does an app's own `yTickFormat`.

### Consumer actions

- None.
