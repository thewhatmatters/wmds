---
bump: patch
---
**A dialog can take a kit's theme, put a picture or a video beside its text, and open from a round sign on a picture.**

- **Dialog** `container`: the element the dialog is placed in, in place of `document.body`. It takes everything set there (a `data-theme`, a brand kit, your own variables) and follows a change while it is open. Its "Discard changes?" and every **AlertDialog**, **Sheet**, **Panel**, **Popover** and **Tooltip** opened from it follow. Without it nothing changes. (#317)
- **Dialog.Body** `media` and `label`: one element beside the text. From 640px two columns, and only the text scrolls; below, one column and one scroll. On a phone on its side (from 640px wide, under 560px high) a dialog that is full screen on phones fills the window, with the footer under the text. At large text it is one column once the text would get less than 16rem. Turning the phone moves the parts and keeps them: a video plays on, focus stays. (#317)
- **IconButton** `emphasis="surface"`: a button on a picture, on the surface circle of the icon **Badge** in every theme (**Carousel**'s overlay arrows already looked like this). `size="2xs"`, for it only: 24px, with a 44 × 44px target. (#317)
- Fixed: **Carousel** `controls="overlay"` on slide 2 or later could fall back a slide when its box changed width, as in a dialog that goes to two columns or a phone that is turned. It keeps its slide, also with Reduce Motion on where the app's own CSS cuts every transition to an instant. (#317)
- **Dialog**, **AlertDialog** and **Sheet** that open scrolling as one (200% text on a phone): the title takes the focus with no focus ring, also after a key opened it. It is not a control; every control keeps its ring. (#317)
- New to copy: **Components/Dialog → Pattern — post beside its caption** and **Components/Button/IconButton → Pattern — open sign on a picture**.

### Consumer actions

- None.
- Optional: a dialog opened from a part with its own theme gets `container={element}`, with the element kept in state (`ref={setKit}`). The element must have no transform, filter or containment, and must not sit under another part of the page.
