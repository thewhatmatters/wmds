---
bump: patch
---

**Dialog**, **AlertDialog** and **Sheet**: a tall header no longer takes all the room.

- When the header and the footer leave the body less than 6rem and the content doesn't fit (a long title on a phone at 200% text, a very short window), the title, the description, the body and the footer scroll together. The close stays in its corner, over what scrolls; nothing else in the panel can scroll, by `scrollIntoView` either. Before, the body could shrink to nothing and its buttons could not be reached.
- With enough room nothing changes: the header and the footer stay, the body scrolls between them. The panel changes over by itself when the text size or the window changes while it is open; the scroll position and the focus stay.
- A panel that opens that way opens at the top with its title in view. The title takes the focus (no ring; it is not a Tab stop), and Tab goes on from there. This holds whatever control asks for focus while the panel opens: `initialFocus`, `autoFocus` or the app's own `focus()`. A notice the app focuses (`tabindex="-1"`, not a Tab stop) keeps the focus and is scrolled into view, so the title may be out of view then. After the first key, press or scroll, or half a second, the app may move the focus as before. With a fixed header the first focus is the same as before.
- **Dialog**: a long title wraps, with the close on its first line. Before, it was cut to one line with an ellipsis.
- **Dialog** and **AlertDialog** have one more element between the panel and its header, body and footer (`data-dialog-scroll`, no box of its own while the body scrolls).

### Consumer actions

None. An app that styles a **Dialog**'s parts as direct children of the panel (`[&>header]`) selects them by attribute instead: `[&_[data-dialog-header]]`, `[&_[data-dialog-body]]`, `[&_[data-dialog-footer]]`.
