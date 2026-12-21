---
bump: patch
---
**SelectableCard: columns per breakpoint, the pick number in list rows, a 60px list thumbnail, a top-start mark and flush rows; Card `dashed` for an empty slot.**

- **SelectableCard.Group** `columns`: one number or `{ base, md, lg }`, each left out taking the one below it. Default unchanged (`{ base: 2, lg: 3 }`; a `responsive` group 3 from `md`). `columns={{ md: 3, lg: 4 }}` gives a post picker four at `lg`. `selectableCardResolveColumns` is exported.
- **SelectableCard.Group** `numbered`: a list row (and a `responsive` group below `md`) now shows the pick number in its mark, as the grid does. It showed a tick before. Screen readers still hear "Pick 2".
- **SelectableCard.Group** `mediaSize`: `md` (40px list thumbnail, default) or `lg` (60px). Grid cards keep the square picture.
- **SelectableCard.Group** `markPosition`: `end` (default, unchanged) or `start` — a grid card's mark in the top-start corner, over the picture.
- **SelectableCard.Group** `listAppearance`: `cards` (default, unchanged) or `rows` — list rows (and a `responsive` group below `md`) flush on the page, no surface or shadow, with a hairline between each and under the last; the pick shows in the mark alone.
- **Card** `variant="dashed"`: an empty slot — a dashed `border-control` edge, no fill, no shadow, muted text ("Pick up to 2 more"). Not a control. New **Components/Card/Card → Pattern — empty slot**.
- New **Components/Card/SelectableCard → Pattern — featured post picker**: the picker beside the featured list (numbers over each picture's top-start corner in the grid, flush rows on a phone), with move and remove buttons and the dashed slot.

### Consumer actions

- A `numbered` SelectableCard group with `layout="list"` or `"responsive"` now shows numbers in its list rows. Nothing to change unless an app relied on the tick there.
- None otherwise. For PitchKit's featured posts, copy **Pattern — featured post picker** (`FeaturedPosts`).
