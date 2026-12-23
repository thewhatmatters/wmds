---
bump: minor
---

**One set of control heights: 28, 36, 44 and 48px.** Controls that share a row now have one height, one text size and matching side padding. Choose by where the control sits: 28px in a card's header, 36px inside a card, 44px in a dialog and on a phone, 48px for the one main action. The table of sizes is in CONSUMING.md → Control heights and **Foundations → Cluster**. No `size` name changes.

What looks different after the upgrade:

- **Button** side padding is 12, 14, 18 and 28px for `xs`, `sm`, `md` and `lg` (it was 14, 16, 20 and 28px), so every `xs`, `sm` and `md` button is 4px narrower. `xs` text is 12px (it was 14px). Heights, icons, gaps and corners are the same. A button with a `status` or `wrap` follows. Buttons inside other WMDS components follow too: the field in **Search** and **CopyField** is 4px wider.
- **Input**, **Select** (`soft` too) and **Combobox** at `size="sm"` are 36px high (they were 32px), with 12px side padding and 14px text (they were 10px and 12px). **Input** and **Combobox** keep 16px text on touch. The message under a small field moves with it.
- **TextArea** `size="sm"`: 12px side padding and 14px text.
- **Dialog.Footer**: its buttons are 44px high at every width, the ones in `start` too. From 640px they were 36px, so a dialog's footer is 8px taller there. On a phone the height is the same. **AlertDialog** is unchanged.
- **Toast** with `actionPlacement: "below"`: on touch the action's side padding is 18px (it was 20px).

New:

- **Button** and **IconButton** at `xs` and `sm` take taps in an unseen area 44px high on a touch screen. They are drawn the same, and nothing changes with a mouse. **IconButton**'s area is 44px wide too, unless another **IconButton** is right beside it. **Notice**, **Toast**, **SiteNav**, **Carousel**, **Card**'s info button and the **Sheet** and **Popover** close had an area of their own and now use this one.
- **Button** and **IconButton** take `phone="md"`: below 640px the control is the whole `md` size (44px high, 18px side padding, 14px text). Off by default. Use it for a small button inside a card, not in a card's header.

### Consumer actions

- **Buttons you pass to Dialog.Footer** (`children`, `start`): remove `size="sm"`, or they stay 36px beside 44px ones. Do the same for buttons in the deprecated `footer` prop.
- **Rows of small buttons:** leave 16px between rows of 28px buttons and 8px between rows of 36px buttons. Closer, the areas overlap on touch and the later button takes the tap.
- **Your own touch area** on an `xs` or `sm` **Button** or **IconButton** (an `after:` layer, or a height set only for phones): remove it. For a full-height button on a phone use `phone="md"`.
- **A small button cut by `overflow: hidden`** close to its edge: the area is cut there too. Leave 8px of room at 28px and 4px at 36px, or accept a smaller area on that side.
- **Negative margins that line a ghost button up with text** (`-ml-4`, `-ml-5`): use the new padding, `-ml-3` for `xs`, `-ml-3.5` for `sm`, `-ml-4.5` for `md`.
- **Beside a small field:** a 36px field now matches **Button** and **IconButton** `sm`. If you set a height to make them match, remove it.
- **Tests and screenshots** that check these sizes need new values.
- If you pasted **Guides/Resource detail → Pattern — resource detail**, copy it again: the Visit button in the footer has no `size`.
