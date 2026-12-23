---
bump: patch
---

**Popover** docs: the axe exception for its focus guards in Safari is now in WMDS's own Storybook, with tests that hold it to those elements. The guards have `role="button"` and no name on purpose, so VoiceOver's cursor lands on one and is sent on into the panel. Nothing in the package changes.

### Consumer actions

None. If you run axe in WebKit, leave out only `aria-command-name` on `[data-base-ui-focus-guard]`, as **Components/Popover** says.
