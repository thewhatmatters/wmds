---
bump: patch
---
**Carousel: arrows and count on the picture.**

- **Carousel** `controls="overlay"` (new value beside `true` and `false`): one slide at a time inside a box the app sizes and crops, with the arrows and the count ("2 of 5") on the picture. A swipe moves one slide at most; it never loops or plays on its own. The two arrows are the only tab stops, and Left and Right work from either. On a touch screen under 640px the arrows hide until one has focus.
- **Carousel** `labels.announcement(position, count)`: what screen readers hear when a slide comes to rest with `controls="overlay"`. Default "Slide 2 of 5"; return your own words for a slide whose picture is missing.
- New pattern: **Components/Carousel → Pattern — slides on a picture**.
- Every other Carousel is unchanged.

### Consumer actions

- None. Code that reads the type `CarouselProps["controls"]` now also gets `"overlay"`; a wrapper that passes it on may need to narrow it to `boolean`.
- When you adopt `controls="overlay"` and run axe, exclude the rule `scrollable-region-focusable` for `[data-carousel-overlay] [data-carousel-viewport]` only. The row is left out of the tab order on purpose: the arrows beside it reach every slide.
