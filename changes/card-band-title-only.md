---
bump: patch
---
**Card: a header band shows the title only; a description goes in the info tooltip.**

- **Card** `variant="band"`: the docs, the **Best practices**, and the **Card.Header** `meta` and `aside` prop docs now state the rule. A band holds the title, the range (`meta`), a legend or a short figure (`aside`), the info button and controls (`end`). A subtitle or a sentence that describes the card goes in `info`, the tooltip on the (i) after the title, never in the band, so cards with and without one keep even bands, most of all in a **Card.Group** row.
- **Pattern — header band table card**: the "12 posts · ranked by reach" `aside` line moved into `info` ("The 12 posts with the most reach in this range, ranked by reach."). Re-copy it.
- No prop changed: `meta` and `aside` stay, for the range and a legend.

### Consumer actions

- Re-copy **Components/Card/Card → Pattern — header band table card**.
- In a band card, move any subtitle or description from `meta` or a text `aside` into `info`.
