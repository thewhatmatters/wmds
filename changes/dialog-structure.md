---
bump: minor
---
**Dialog: one header, body and footer frame for every dialog (#225).**

- **Dialog.Body** (new) holds the content. It scrolls between a pinned header and footer, with 16px padding on phones and 24px from 640px.
  - `description` is now the body's first paragraph (14px, muted, at every width), no longer a caption under the title.
  - On open, the first text field takes focus. The focus ring shows only when a key opened the dialog; after a mouse it shows once focus moves on (Tab).
- **Dialog.Footer** (new) takes `primary`, `cancel`, `start` and `children`. Its buttons are **Button** `sm` (36px) from 640px. Below 640px they fill the row at 44px.
  - A disabled `primary` with a `disabledReason` is `aria-disabled`, stays focusable and shows the reason in a **Tooltip**.
  - `status: "loading"` reads "Saving…".
  - The footer's hairline (`border`) shows only while content sits below the fold.
- The header is the title (17px semibold) and the close. The close is an **IconButton** `md` (44px) named "Close", which used to be "Close dialog". A hairline (`border`) runs under the header.
- **`phone`** (new) is `card` (a 16px margin) or `full` (the whole screen, safe-area insets).
  - The default is `card` for `sm` / `md` and `full` for `lg` / `xl` / `full`. `lg` used to stay a card on phones.
  - The phone switch is now 640px for every size, including `full`. It used to be 768px.
- **Dialog** `unsaved` (new) makes Escape, the close and Cancel ask "Discard changes?" first, and turns off scrim dismiss. Its words are in `labels`.
- **AlertDialog**: the title is 17px semibold. Cancel is **Button** `secondary` (it was `ghost`). Below 640px the two buttons share the row, and `placement="sheet-on-mobile"` switches at 640px (it was 768px). The buttons stay 44px.
- Deprecated (they still render and warn once in development):
  - `footer` is wrapped in **Dialog.Footer**;
  - `fullOnMobile` maps to `phone="full"`;
  - `headerStart`, `headerEnd` and `headerLayout` are ignored.
- **Guides/Resource detail**: the title moves into the dialog header. The position and previous / next move into the footer on the left, with Visit on the right.

### Consumer actions

- Move `footer={…}` to a `<Dialog.Footer cancel primary={{ label, onClick }} />` child.
- Wrap dialog content in `<Dialog.Body>`.
- Replace `fullOnMobile` with `phone="full"`.
- Remove `headerLayout="bar"`, `headerStart` and `headerEnd`. Put previous / next in `Dialog.Footer` `start`, and Save in `primary`.
- Set `phone="card"` on an `lg` dialog that should stay a card on phones.
- Tests that find the close by the name "Close dialog" now use "Close".
- Re-copy **Components/Dialog → Pattern — dialog**, **Pattern — form dialog**, **Pattern — links outside the panel**, **Pattern — wide picker** and **Pattern — full screen on phones**; **Guides/Resource detail → Pattern — resource detail**; **Guides/Overlay flows → Pattern — notification preferences**.
