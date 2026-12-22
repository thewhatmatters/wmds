---
bump: patch
---
**SelectableCard: columns per breakpoint, the pick number in list rows, a 60px list thumbnail, a top-start mark, flush rows and tiles, and `meta`; Card `dashed` for an empty slot.**

- **SelectableCard.Group** `columns`: one number or `{ base, md, lg }`, each left out taking the one below it. Default unchanged (`{ base: 2, lg: 3 }`; a `responsive` group 3 from `md`). `columns={{ md: 3, lg: 4 }}` gives a post picker four at `lg`. `selectableCardResolveColumns` is exported.
- **SelectableCard.Group** `numbered`: a list row (and a `responsive` group below `md`) now shows the pick number in its mark, as the grid does. It showed a tick before. Screen readers still hear "Pick 2".
- **SelectableCard.Group** `mediaSize`: `md` (40px list thumbnail, default) or `lg` (60px). Grid cards keep the square picture.
- **SelectableCard.Group** `markPosition`: `end` (default, unchanged) or `start` — a grid card's mark in the top-start corner, over the picture.
- **SelectableCard.Group** `appearance`: `cards` (default, unchanged) or `flush` — no card. List rows (and a `responsive` group below `md`) sit on the page with a hairline between each and under the last, and the pick shows in the mark alone. Grid tiles (and `responsive` from `md`) are the picture and the words with no fill, border or padding; a pick puts a 2px primary ring on the picture itself. Flush marks are drawn for photos: a picked one is a dark number or tick (primary fill, light numeral) with a light halo, an unpicked one an outline circle (a light ring between dark hairlines) — 3:1 over light and dark pictures in both themes.
- **SelectableCard** `meta`: a one-line caption such as "Reel · Aug 24" — above the title in a grid card or tile, after the description in a list row. Pass no-break spaces to keep the date whole. Screen readers hear it first in the description.
- **Card** `variant="dashed"`: an empty slot — a dashed `border-control` edge, no fill, no shadow, muted text ("Pick up to 2 more"). Not a control. New **Components/Card/Card → Pattern — empty slot**.
- New **Components/Card/SelectableCard → Pattern — featured post picker**: the picker beside the featured list (numbers over each picture's top-start corner in the grid, flush rows on a phone), with move and remove buttons and the dashed slot. Caption order in a tile: "Reel · Aug 24", the reach in bold, then likes and saves. In the featured list, Up on the first row and Down on the last stay in place, disabled (`aria-disabled`, still focusable) with the reason in a tooltip and the description ("Already first" / "Already last"), so the button columns line up; "type · date" never cuts the date: a narrow line breaks only after the dot ("Carousel ·" then "Aug 26"), only a type word too long for its line truncates, and under 20rem the row's buttons take their own line.

### Consumer actions

- A `numbered` SelectableCard group with `layout="list"` or `"responsive"` now shows numbers in its list rows. Nothing to change unless an app relied on the tick there.
- None otherwise. For PitchKit's featured posts, copy **Pattern — featured post picker** (`FeaturedPosts`).
