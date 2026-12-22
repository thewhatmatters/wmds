---
bump: patch
---
**Card.Group: band cards in a row share one header-band height.**

- **Card.Group** (new part of **Card**): a grid of cards (`columns`: one number or `{ base, md, lg, xl }`, default one column on phones, two from `md`, three from `lg`). Each `variant="band"` card in it puts its **Card.Header** band and its **Card.Inset** on two shared row tracks (CSS subgrid). In a visual row every band takes the tallest band's height, so the bands' tops and bottoms line up and the insets start on one line. The band's content sits at its top, so titles share their first line, and each inset takes the tallest inset's height. A stacked phone column keeps each band at its own height. It's CSS only, with no measuring, so the server render is already aligned.
- New exports: `cardGroupDefaultColumns`, types `CardGroupColumns` and `CardGroupProps`.
- New **Pattern — band cards in a row**. Cards outside a **Card.Group** don't change.

### Consumer actions

- None. To align the bands in a row, wrap the band cards in `<Card.Group>` in place of the app's own grid, and set `columns` if the row isn't one, two and three across.
