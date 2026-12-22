---
bump: patch
---
**Dialog: the body starts closer under the header.**

- **Dialog**: under the header (title and close), **Dialog.Body** — and a `description` or loose content — now starts 6px down instead of 24px (16px on phones), so the first line sits 26px under the title from 640px and 22px below it (was 44px and 32px). A dialog with no header keeps the full padding. **AlertDialog** is unchanged.

### Consumer actions

- None. Remove any negative top margin or padding override an app added to pull a dialog's first field up.
