# ADR-0051: VideoPlayer and Slider

**Status:** Proposed
**Date:** 2026-12-24

## Context

PitchKit's post dialog plays a creator's reel from an address that may take a while, run out or never come (#317). The browser's own controls differ per browser, cover a narrow upright video and can't show "no video, watch it elsewhere". WMDS patterns have no play or pause control by Randy's rule. The post dialog is Randy's exception (2026-12-24), because there someone opens a video to watch it.

## Decision

Ship **Slider** as an atom on Base UI's Slider, and **VideoPlayer** as a molecule that composes **Slider** and **IconButton**. No new dependency and no new colour token.

- **The app says what it knows** in `source`: `pending`, `ready` with an address, or `none`. The player shows loading, playing, paused or no video.
- **Time limits and retries belong to the app.** Only the app knows whether a new address can be had. The player tells it `onFail(src)` once per address and shows loading until it gets an answer.
- **Buttons follow the video's own events**, never what was last asked of it. A refused start is paused. A `play()` rejected because the address changed says nothing.
- **Muted before the address.** React leaves `muted` out of server HTML and writes no attribute, and an iPhone needs both. So the address is set by script, after `muted`, and server HTML holds no address.
- **Removing the address** also calls `load()`, or browsers download the rest.
- **A press while loading counts.** The button shows what will happen (Pause when the video will start by itself), so a fast video doesn't flash from Play to Pause. It is not IconButton `loading`, which takes no press.
- **Reduced motion** is read live. A video that started by itself stops when it is switched on; one that someone started goes on.
- **Sizes of the bar are in px**, so at 200% text the bar still fits a picture 176px wide. The action's words do grow; when a word would break, measured with `useFit`, the icon gives it its room.
- **Keyboard focus is drawn inside** the bar's buttons and the action: 2px wide, 2px in from the edge. Outside it would lie on the picture, where no contrast is certain. It is an outline, so forced colours keep it.
- **The bar stays left to right** on right-to-left pages, as time does on a player.
- **Slider** adds five things to Base UI: arrows can move more than the grain of a drag, a cancelled drag ends, a tap without a move ends (Base UI 1.8.0 forgets the change of `pointerdown` when `touchstart` follows at the same place), the thumb shows when `min` equals `max`, and the direction is read from the page.
- **At the end** the player pauses the video itself when the browser didn't: from the second end on, WebKit says `ended` but sends no `pause`.

## Consequences

Apps paste **Pattern — post video**, which holds a time limit and one retry. Not for moving backgrounds; those stay without a control. Captions, full screen and speed are not in it.

## References

- ADR-0004, ADR-0005, ADR-0008, ADR-0016
