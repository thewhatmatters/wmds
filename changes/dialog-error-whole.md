---
bump: patch
---
**Dialog, AlertDialog, Sheet: an error message always has room to show whole.** On a small phone at 200% text a message in the body (a **Notice** with `live`, `role="alert"`) could be taller than the space between the header and the footer, so its end was behind the buttons. The header, body and footer now scroll as one while such a message is there, as they already did when the body had under 6rem. Nothing changes where the message fits.

### Consumer actions

- None. Your app still scrolls the message into view.
