---
bump: patch
---
**Slider and VideoPlayer: a video someone opens, with one bar on the picture.**

- **Slider** (new): one value on a thin track, by mouse, finger and keyboard. `onValueChange` tells every change, `onValueCommit` the last one once at the end; `valueText` is what screen readers say. **Pattern — value beside the track**.
- **VideoPlayer** (new): an upright video, whole and never cropped, with play or pause, position and sound. The app gives `source` (`pending`, `ready` with an address, or `none`) and one `action` for when there is no video. Time limits and retries belong to the app; `onFail` comes once per address. Not for moving backgrounds. **Pattern — post video**.

### Consumer actions

- None.
