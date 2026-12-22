---
bump: patch
---
**Card: a header band card (`variant="band"`, `Card.Inset`); Table: a muted header row and `inset`.**

- **Card** `variant="band"` (opt-in): the muted fill on an emphasized hairline with 14px corners and no shadow. **Card.Header** in it is a 52px band: `title` (the heading, `titleAs` default `h3`), `info` (a string becomes a muted Info **IconButton** `xs` with a **Tooltip**, named "About {title}" or `infoLabel`), `meta` (the range, caption style), `aside` (supplemental data — a **Chart.Legend**, or a caption line such as "12 posts · ranked by reach") and `end` (controls, such as a **SegmentedControl** `sm` Chart / Table switch). No collapse control. The band reads its own width: below 40rem the range moves under the title and the aside takes its own line; from 64rem everything is one line.
- New **Card.Inset**: the surface panel 6px inside a band card's sides and bottom, 10px corners on the same hairline. `padding` `md` (default, 20px sides and top, 16px bottom, for a chart) or `none` (a table). New exports `cardInsetPaddings`, `CardInsetPadding`, `CardInsetProps`, `cardHeaderTitleElements`, `CardHeaderTitleElement`.
- **Card.Header** `title`, `titleAs`, `info`, `infoLabel`, `meta` and `aside` also work in other cards, in the existing header row. A header without them renders as before. `title` on **Card.Header** is now the heading text, not the HTML `title` attribute.
- New tokens `--radius-card-band` (the card body radius, 14px) and `--radius-card-inset` (`--radius-surface` less 6px, 10px); both follow a kit's surface radius. No new colours: the band is `--color-muted-surface`, the inset `--color-surface`, the edges `--color-border-emphasized`, in every theme.
- **TableHeader** `tone`: `default` (unchanged) or `muted` — the header row on the muted fill, 40px tall, labels in the caption style and secondary ink. **Table** `inset`: the first and last columns 20px from the panel's edges. New exports `tableHeaderTones`, `TableHeaderTone`, `TableHeaderProps`.
- Every existing variant, header, body and table draws as before.
- Storybook: **Components/Card/Card → Pattern — header band chart card** ("Pins mark posts" joins the legend while the chart has pins), **Pattern — header band table card**, **Reference — header band anatomy**, **… at 390**, **… chart without pins**, **… with stat tiles**; **Components/Table → Reference — muted header row**.

### Consumer actions

- None. To adopt the band card, paste **Pattern — header band chart card** or **Pattern — header band table card**.
