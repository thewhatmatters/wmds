---
bump: patch
---
**VideoPlayer: `ground={false}` for a box that has its own grey.**

- The player's frame has a grey of its own behind the picture. In a box with a ground (`bg-neutral`) a cover that didn't load showed two greys. `ground={false}` leaves the frame's out, the same prop as on **EmbedPlayer**. Without it nothing changes.

### Consumer actions

- If a **VideoPlayer** sits in a box with its own ground, add `ground={false}` to it. Keep the box's ground at every width.
