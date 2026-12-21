---
bump: patch
---
**Stat: `loadingLines={0}` for a loading cell whose tile has no line under the figure.**

- **Stat.Group**, **Stat** and **Stat.Tab** `loadingLines` (`divided` rows) now accept `0`, alone or per width (`{ base: 0, lg: 1 }`). A loading cell with `0` holds the label and the figure only, no line under it. Use it on a tile whose loaded form has no `context` or `detail`, so a two-by-two row of such tiles loads at the loaded row's height. Below lg, a row of tiles without lines was one line taller while loading.
- The default is unchanged: one line. `1` and `2` are unchanged too, and every existing loading row draws as before. A cell given `context` while loading (Refresh) still lays out that text and ignores `loadingLines`.
- New **Components/Stat → Reference — loading tiles with no line**.

### Consumer actions

- None. If a tile has no line under its figure, pass `loadingLines={0}` on it while loading.
