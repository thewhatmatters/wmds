---
bump: patch
---
**Toast: the action under the words, and messages in a list.**

- `toast.add({ actionPlacement: "below" })`: a card's action goes under the words, in line with them, as a filled **Button** (36px, 44px on touch), with the dismiss button on the title's line. `beside` stays the default and looks the same. A pill keeps its action beside the words.
- **Toaster** `layout="list"`: every message in full, one above the other, the newest on top. One that is there never moves for a new one. Three at most (`maxVisible`), and as many as fit in the window; the next one is read out at once and waits for room: a timed one closes unseen once its own time has passed, one with `duration: null` keeps waiting. At a top `position` the newest comes under the others. `stack` stays the default.
- A card's dismiss button takes taps on 44 × 44px on a touch screen. Nothing moves.
- A card with a title and no second line: the title is centred on the status mark and the dismiss button (it sat 3 to 4px higher). Cards with a second line look the same.
- In React StrictMode (`next dev`) a message that is there when the **Toaster** mounts is read out too.
- New pattern: **Components/Toast → Pattern — message that stays, in a list**. New types: `ToastActionPlacement`, `ToastLayout`.

### Consumer actions

- None.
