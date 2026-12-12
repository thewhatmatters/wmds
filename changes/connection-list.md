---
bump: patch
---
**ConnectionList: services an account can connect.**

- **ConnectionList** (new molecule): a soft bordered `ul` (surface radius, hairline, page ground) with one **ConnectionList.Item** per service — an icon tile (48px, 40px on phones; surface fill, hairline, 12px corner, decorative), the `name` (16px semibold), a `description` under it (under the whole row on phones) and an action at the end. `status` `idle` / `pending` / `connected` / `error`. With no `action` the item draws a **Button**: Connect (primary, named "Connect {name}", `onConnect`) → Connecting… (`status="loading"`, focus kept) → a "Connected" **Badge** and Disconnect (outline, `onDisconnect`). `status="error"` with `error`: the error replaces the note in the error colour with `role="alert"`, the box's hairline turns to the error colour, and the action is described by it. `action` takes your own control, or a function that receives `aria-describedby` (a form's submit **Button**). Words in `labels`. On phones the action wraps under the name when the two don't fit on one line. Paste **Components/ConnectionList → Pattern — connect an account**.

### Consumer actions

- None.
