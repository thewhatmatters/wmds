---
bump: patch
---
**SelectableCard: pictures, pick numbers, a limit with its reason, and a phone list.**

- **SelectableCard** `media`: a picture for the option (an `<img>` or **Media**) — square at the top of a grid card, a 40px thumbnail in a list row.
- **SelectableCard.Group** `numbered`: a picked grid card shows its place in `values` (1, 2, 3…) in the corner instead of the tick. Screen readers hear "Pick 2" after the card's name (`labels.order` for other words). `values` is the pick order; a new pick goes to the end, and removing one renumbers the rest.
- **SelectableCard.Group** `max` and `limitReason`: once `max` cards are picked, the others are dimmed and can't be picked, but stay in the tab order (`aria-disabled`). `limitReason` ("6 of 6. Remove one to pick another.") shows over the cards, is announced politely, and is read as each unavailable card's description.
- **SelectableCard** `disabled` and `disabledReason`: one option that can't be picked, with its reason shown and read.
- **SelectableCard.Group** `layout`: `grid` (default, unchanged), `list` (one row per option with a tick at its end, for a phone) and `responsive` (list below `md`, grid from `md`).
- Fix: a picked card now shows its brand edge. Before, the unpicked card's transparent border outranked `border-brand`, so picked and unpicked cards looked the same apart from the tick.
- `title` and `description` take any node. A text-only grid card otherwise looks as before.
- New **Components/Card/SelectableCard → Pattern — post picker with a limit**.

### Consumer actions

- None. Existing groups are unchanged. For a numbered picture picker with a limit, copy **Pattern — post picker with a limit**.
