---
bump: patch
---
**Card: a pill shape.**

- **Card** `shape="pill"`: a fixed 28px corner whatever the theme sets for surfaces (16px by default, 20px in `studio` and `pitchkit`, square in `report`) — a floating bar or a short card. The radius knobs inside the card (`--radius-card-shell` 28px, `--radius-card-body` and `--radius-card-band` 26px, `--radius-card-inset` 22px) follow it, so a body well or an inset keeps the outer curve. `cardShapes` now lists `pill`.

### Consumer actions

- None. Code that switches over every `CardShape` value gets a third case, `pill`.
