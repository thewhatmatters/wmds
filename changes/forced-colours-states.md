---
bump: patch
---
**States show in Windows high contrast.**

Forced colours (`forced-colors: active`) remove fills and shadows, so states drawn that way were lost. All of this is inside forced colours, in the system's own colours; nothing changes in normal colours.

- **Switch** shows its knob, and on and off differ (on is a filled track). **Radio** shows which one is chosen, and **Checkbox** its mixed state.
- **Progress**, **Meter**, **StepProgress**, **Chart.RankedBars** and the **Carousel** scrubber show the bar and its track.
- **Status** dots, the dot in a **Badge** `status` pill and **Avatar** presence show. Every tone has the same colour there, so keep the word beside it.
- **VideoPlayer**: Play, Sound and the action show keyboard focus in the Highlight colour, as every other control.

### Consumer actions

- None.
