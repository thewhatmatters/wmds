---
bump: patch
---
**SegmentedControl: options that open something. Popover: hung from another element.**

- **SegmentedControl** `SegmentedControl.Action` (new): an option that opens something and is never selected, such as a range that comes with a paid plan. Pressing it leaves `value`, the thumb and `onValueChange` alone. The arrow keys reach it without opening it; Enter and Space press it. Screen readers hear a button, not a choice, with what its icon means from `startLabel` ("90 days, Locked"). It goes in **Popover.Trigger** `render`. **SegmentedControl.Item** is unchanged. New pattern: **SegmentedControl → Pattern — locked options with a note**.
- **Popover** `anchor` on **Popover.Content** (new): the element the popover hangs from, in place of its trigger. Focus still goes back to the trigger. Without it nothing changes.
- **Popover** with several triggers: a press on another trigger keeps the popover open and no longer calls `onOpenChange(true)` a second time.
- **Popover** (fixed, in every app): a popover whose text is taller than the room left, with no control in its body, could not be scrolled with the keyboard in Safari. While it scrolls, that text is now a tab stop with a focus ring, named by the popover's title. The close button still has the first focus, and the stop goes away when the text fits.

### Consumer actions

- None.
