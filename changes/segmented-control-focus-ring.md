---
bump: patch
---
**SegmentedControl: the keyboard focus ring shows on the selected segment.**

- **SegmentedControl**: the focus ring was drawn under the selected segment's raised thumb, so the segment that takes focus (the selected one) showed no ring in either theme. The ring is now a layer above the thumb and the label. It looks the same as before: a 2px inset ring in the focus-ring colour, shown on keyboard focus only, not on a pointer press. Unselected segments, the thumb and the label are unchanged.

### Consumer actions

- None.
