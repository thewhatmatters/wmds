---
bump: patch
---
**CopyField: every copy is announced, and the button keeps its name.**

- **CopyField:** "Copied" is announced politely from the button's status once per copy — a second copy while "Copied" still shows is announced again and restarts the 2s hold (before, it was silent and the hold ran from the first copy). The button's accessible name stays `copyLabel` ("Copy key") while its label shows "Copied" (before, it changed to "Copied"). A refused copy, or a page without the Clipboard API (plain http), never shows "Copied": the value is selected, `execCommand('copy')` is tried, and the hint ("Press Cmd/Ctrl+C to copy.") is shown and announced, again on each attempt.
- **Button:** `statusKey` — change it to announce the same `status` again from the polite status beside the button.
- New **Components/CopyField → Reference — what is announced**.

### Consumer actions

- None. A test that finds the copy button by the name "Copied" during the hold should find it by `copyLabel` ("Copy key").
