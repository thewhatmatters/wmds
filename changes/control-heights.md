---
bump: minor
---

**One set of control heights: 28, 36, 44 and 48px.** Controls that share a row now have one height, one text size and matching side padding. Choose by where the control sits: 28px in a card's header, 36px inside a card, 44px in a dialog and on a phone, 48px for the one main action. The table of sizes is in CONSUMING.md → Control heights and **Foundations → Cluster**. No `size` name changes.

What looks different after the upgrade:

- **Button** side padding is 12, 14, 18 and 28px for `xs`, `sm`, `md` and `lg` (it was 14, 16, 20 and 28px), so every `xs`, `sm` and `md` button is 4px narrower. `xs` text is 12px (it was 14px). Heights, icons, gaps and corners are the same. A button with a `status` or `wrap` follows. Buttons inside other WMDS components follow too: the field in **CopyField** is 4px wider.
- **Input**, **Select** (`soft` too) and **Combobox** at `size="sm"` are 36px high (they were 32px), with 12px side padding and 14px text (they were 10px and 12px). **Input** and **Combobox** keep 16px text on touch. The message under a small field moves with it.
- **TextArea** `size="sm"`: 12px side padding and 14px text.
- **Dialog.Footer**: its buttons are 44px high at every width, the ones in `start` too. From 640px they were 36px, so a dialog's footer is 8px taller there. On a phone the height is the same. **AlertDialog** is unchanged.
- **Toast** with `actionPlacement: "below"`: on touch the action's side padding is 18px (it was 20px).
- **Search**: 36, 44 and 48px for `sm`, `md` and `lg`. The 40px and 56px sizes go away. Text and side padding are **Input**'s (12, 12 and 16px in; 14, 14 and 16px text), and the button inside is 28, 36 and 36px high. `glass` follows.
- **MoreMenu** `avatar`: 44px, and the picture fills it. The 40px circle with a 36px picture goes away. Hover and the open menu tint the picture a little in place of the ring around it.
- **Carousel** `controls="overlay"`: the buttons on the picture are 36px. The 32px size goes away.
- **ReorderList**: the arrows are 36px with a mouse. The 32px size goes away. On touch they stay 44px, and rows keep their height.
- **FilterPanel.Sheet**: Clear all and Show are 44px high (they were 36px), so the footer is 8px taller. On a small phone at large text they go under each other.

New:

- **Button** and **IconButton** at `xs` and `sm` take taps in an unseen area 44px high on a touch screen. They are drawn the same, and nothing changes with a mouse. **IconButton**'s area is 44px wide too. On a side with a button, link, field or **Chip** right beside it, the area stops at the button's edge. **Notice**, **Toast**, **SiteNav**, **Carousel**, **Card**'s info button and the **Sheet** and **Popover** close had an area of their own and now use this one.
- **Button** and **IconButton** take `phone="md"`: below 640px the control is the whole `md` size (44px high, 18px side padding, 14px text). Off by default. Use it for a small button inside a card, not in a card's header.

### Consumer actions

- **Buttons you pass to Dialog.Footer** (`children`, `start`): remove `size="sm"`, or they stay 36px beside 44px ones. Do the same for buttons in the deprecated `footer` prop.
- **Rows of small buttons:** leave 16px between rows of 28px buttons and 8px between rows of 36px buttons. Closer, the areas overlap on touch and the later button takes the tap.
- **A small IconButton or MoreMenu close to another control:** leave at least 8px when the other control is not right beside it in the markup (in a labelled field, or two or more wrappers deep). Closer, the button takes up to 8px of the other's taps on touch.
- **Your own touch area** on an `xs` or `sm` **Button** or **IconButton** (an `after:` layer, or a height set only for phones): remove it. For a full-height button on a phone use `phone="md"`.
- **A small button cut by `overflow: hidden`** close to its edge: the area is cut there too. Leave 8px of room at 28px and 4px at 36px, or accept a smaller area on that side.
- **Negative margins that line a ghost button up with text** (`-ml-4`, `-ml-5`): use the new padding, `-ml-3` for `xs`, `-ml-3.5` for `sm`, `-ml-4.5` for `md`.
- **Search** `lg` is 8px lower and `sm` 4px lower: check the height of what stands beside it. It no longer matches a **PromptBar**.
- **MoreMenu** `avatar`: the picture now reaches the button's edge. Remove a negative margin that pulled it into line.
- **Beside a small field:** a 36px field now matches **Button** and **IconButton** `sm`. If you set a height to make them match, remove it.
- **Tests and screenshots** that check these sizes need new values.
- If you pasted **Guides/Resource detail → Pattern — resource detail**, copy it again: the Visit button in the footer has no `size`.
