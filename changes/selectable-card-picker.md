---
bump: patch
---
**SelectableCard: columns per breakpoint, the pick number in list rows, a 60px list thumbnail; Card `dashed` for an empty slot.**

- **SelectableCard.Group** `columns`: one number or `{ base, md, lg }`, each left out taking the one below it. Default unchanged (`{ base: 2, lg: 3 }`; a `responsive` group 3 from `md`). `columns={{ md: 3, lg: 4 }}` gives a post picker four at `lg`. `selectableCardResolveColumns` is exported.
- **SelectableCard.Group** `numbered`: a list row (and a `responsive` group below `md`) now shows the pick number in its mark, as the grid does. It showed a tick before. Screen readers still hear "Pick 2".
- **SelectableCard.Group** `mediaSize`: `md` (40px list thumbnail, default) or `lg` (60px). Grid cards keep the square picture.
- **Card** `variant="dashed"`: an empty slot — a dashed `border-control` edge, no fill, no shadow, muted text ("Pick up to 2 more"). Not a control. New **Components/Card/Card → Pattern — empty slot**.
- New **Components/Card/SelectableCard → Pattern — featured post picker**: the picker beside the featured list, with move and remove buttons and the dashed slot.

### Consumer actions

- A `numbered` SelectableCard group with `layout="list"` or `"responsive"` now shows numbers in its list rows. Nothing to change unless an app relied on the tick there.
- None otherwise. For PitchKit's featured posts, copy **Pattern — featured post picker** (`FeaturedPosts`).
