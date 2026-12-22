---
bump: patch
---
**Dialog: the "Discard changes?" question has a close. Stat: tiles side by side keep their figures level.**

- **Dialog** `unsaved`: the "Discard changes?" **AlertDialog** now has the close (X) at the end of its title line, named by the dialog's `labels.close` ("Close"); it does what Keep editing does. Keep editing keeps the first focus.
- **Stat**: plain tiles side by side (siblings in one grid or flex row) stretched to one height keep their figures level when one label wraps and the next doesn't ("Typical reach" on one line beside "Engagement rate" on two, at 390px in paper, studio and report): the shorter label row takes the difference under it. It is right in the server render and the first paint (CSS) when the lines under the figures match; when they differ it is measured after mount. Tiles alone, not stretched, or with matching labels are unchanged.
- **Stat**: a plain tile's info button stays on its label's first line when the label wraps (it sat between the lines, about 10px lower than its neighbour's).

### Consumer actions

- None.
