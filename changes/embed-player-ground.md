---
bump: patch
---
**EmbedPlayer: one grey in a box that has a ground of its own.**

- **EmbedPlayer** `ground` (default `true`, the look of today): `ground={false}` takes the grey behind the picture away. The grey is see-through, so in a box with `bg-neutral` the two added up to a second, darker one: beside a picture that doesn't fill the frame, and where there is none.
- **Pattern — linked videos in a dialog**: the player has `ground={false}`, and the box of a wide video keeps its `bg-neutral` on phones.

### Consumer actions

- Where **EmbedPlayer** stands in a box with `bg-neutral`, add `ground={false}` and keep the box's `bg-neutral` at every width (take `max-sm:bg-transparent` off it).
- Re-copy **Components/EmbedPlayer → Pattern — linked videos in a dialog**, or make those two edits in your copy.
