---
bump: patch
---
**Carousel: opt-in Previous and Next buttons.**

- **Carousel** `controls` (default off): two **IconButton**s, "Previous" and "Next" (outline, 44px targets, Lucide chevrons that turn round in a right-to-left row), at the end of a row under the items; the scrubber and the counter sit beside them in that row. Each press moves one item (no glide under reduced motion). Previous is `aria-disabled` on the first item and Next on the last, and focus stays on the button. They hide, keeping their space, while every item fits; with `loop` they never stop. `labels.previous` / `labels.next` word them. Without `controls` nothing changes. Copy **Components/Carousel → Pattern — slides with controls**.

### Consumer actions

- None.
