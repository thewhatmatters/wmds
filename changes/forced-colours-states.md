---
bump: patch
---
**States show in Windows high contrast.**

Forced colours (`forced-colors: active`) remove fills and shadows and give transparent text a colour, so states drawn that way were lost. All of this is inside forced colours, in the system's own colours; nothing changes in normal colours.

- **CodeInput** no longer shows the code twice: the real input stays invisible over the cells. The caret and the divider show.
- **Switch** shows its knob, and on and off differ (on is a filled track). **Radio** shows which one is chosen, and **Checkbox** its mixed state.
- **Progress**, **Meter**, **StepProgress**, **Chart.RankedBars** and the **Carousel** scrubber show the bar and its track.
- **Status** dots, the dot in a **Badge** `status` pill and **Avatar** presence show. Every tone has the same colour there, so keep the word beside it.
- **VideoPlayer**: Play, Sound and the action show keyboard focus in the Highlight colour, as every other control.
- **The chosen item** of a **SegmentedControl**, a pill **Tab**, a **NavList**, a **Chip** filter, a **PillGroup** and **SiteNav**'s current page is a Highlight fill with its words in HighlightText. The segmented and pill tracks have an edge, and so has a chip that isn't chosen. An underline **Tab** shows its line, and a **Stat.Tab** a 4px one.
- **Filled buttons** (**Button** and **IconButton** `primary`, `secondary`, `destructive`, `inverse`, with a `status` too, **FloatingActionButton**, the **PromptBar** send button, the `soft` and `icon` **Select**) have a 1px edge, GrayText while disabled. Outline and ghost buttons are as they were.

### Consumer actions

- None.
