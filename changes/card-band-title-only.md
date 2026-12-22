---
bump: patch
---
**Card: a header band shows the title only; the range and any description go in the info tooltip.**

- **Card** `variant="band"`: the band shows the title only. The range ("Nov 22 to Dec 21", "Last 28 days") and any description go in `info`, the tooltip on the (i) after the title. A legend or short figure goes in `aside`, and controls go in `end`. A second line under the title (a range or a subtitle) makes bands uneven, most of all side by side in a **Card.Group** row. The docs, **Best practices**, and the **Card.Header** `meta` and `aside` prop docs say so.
- **Card.Header** `meta` stays, but is documented as not for band cards.
- **Pattern — header band chart card**: the range moved from `meta` into `info` ("Nov 22 to Dec 21. Reach is each day's count, added up. …"). Re-copy it.
- **Pattern — header band table card**: the "12 posts · ranked by reach" `aside` line and the range moved into `info`; `TopPostsCard` takes a `range`. Re-copy it.
- **Pattern — band cards in a row**: the range moved from `meta` into `info`, and the example titles are shorter. Re-copy it.

### Consumer actions

- Re-copy **Components/Card/Card → Pattern — header band chart card**, **Pattern — header band table card** and **Pattern — band cards in a row** (`TopPostsCard` now needs `range`).
- In a band card, move any range or subtitle from `meta`, or a text `aside`, into `info`.
