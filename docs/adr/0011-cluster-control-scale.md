# ADR-0011: Cluster control scale

**Status:** Accepted  
**Date:** 2026-09-04 (amended 2026-12-23: four control heights; 2026-12-26: one set of size names)

**Which names count now:** those in the last amendment, in Consequences and in Related. Context, Decision and the first amendment keep the names of their time, where `sm`, `md` and `lg` of a cluster tier, **Chip**, **SegmentedControl** and **Tab** were the heights now named `xs`, `sm` and `md`.

## Context

**Chip**, **IconButton**, and compact **Button** controls often sit in one horizontal row — Card header `end` slots, filter rails, toolbar groups. Each component had its own size ladder:

- Chip `sm` = 28px, IconButton `sm` = 32px (mismatch in Card header stories)
- No canonical pairing; developers expected `sm` + `sm` to align

Primary **Button** `md` (44px) remains the default action size — cluster scale is for **dense rows**, not every button on the page.

## Decision

### Shared cluster tiers (`src/theme/cluster.css`)

| Cluster tier | Token | Height (4px spacing) |
|--------------|-------|----------------------|
| **sm** | `--cluster-height-sm` | 28px (7× spacing) |
| **md** | `--cluster-height-md` | 36px (9× spacing) |
| **lg** | `--cluster-height-lg` | 44px (11× spacing) |

Class recipes live in **`src/lib/clusterScale.ts`**. Storybook: **Foundations → Cluster**.

### Component size props (canonical pairing)

| Cluster tier | Chip | IconButton | Button (compact) |
|--------------|------|------------|------------------|
| **sm** | `sm` | `xs` | `xs` |
| **md** | `md` | `sm` | `sm` |
| **lg** | `lg` | `md` | `md` |

Use **`iconButtonSizeForCluster()`** / **`buttonSizeForCluster()`** when composing headers — do not guess prop names.

### Extended sizes (outside cluster)

- **IconButton `lg`** — 48px FAB / hero icon actions
- **Button `lg`** — 48px extended actions
- **IconButton `inset`** — dismiss inside Chip shell (smaller than cluster sm)

### `--spacing` unchanged

Cluster heights derive from **7 / 9 / 11 × `--spacing`** (4px base). **Component classes** use matching Tailwind utilities (`h-7`, `h-9`, `min-h-11`, `size-7`, …) via `clusterScale.ts` — not `length:var(--cluster-*)` in class strings.

## Amendment: four control heights (2026-12-23)

Controls that share a row had different heights, text sizes and side padding at the same place in the UI: a 32px field beside a 36px button, 14px text in a 28px button beside 12px in a segmented control. Every control now has one of four heights, chosen by where it sits.

| Height | Where | Button, IconButton | Input, Select, Combobox | SegmentedControl, Chip, Tab | Button side padding | Text |
|--------|-------|--------------------|-------------------------|-----------------------------|---------------------|------|
| 28px | A card's header | `xs` | none | `sm` | 12px | 12px |
| 36px | Inside a card | `sm` | `sm` | `md` | 14px | 14px |
| 44px | A dialog, a phone | `md` | `md` | `lg` | 18px | 14px |
| 48px | The one main action | `lg` | `lg` | none | 28px | 16px |

- **Fields:** Input, Select and Combobox `sm` go from 32px to 36px, with 12px side padding and 14px text. Input keeps 16px text on touch, so iOS does not zoom.
- **Dialog.Footer:** `md` (44px) at every width, for the actions and the `start` buttons.
- **Touch:** Button and IconButton `xs` and `sm` own their 44px tap area (`pointer: coarse`). Button's grows in height only. IconButton's grows on all sides, and stops at the button's own edge on a side with another control right beside it (`tap-area-icon` in `theme/cluster.css`): CSS cannot read the gap between two, so any two side by side count as close. A control deeper in the markup than the rule looks needs 8px. The layer has zero specificity, so a component that needs another shape (Toast's dismiss, Chip's ×, a Stat's info button) sets its own and there is never a second one. Rows of 28px buttons need 16px between them and rows of 36px buttons 8px.
- **Phone:** `phone="md"` on Button and IconButton draws the whole `md` size below 640px. Off by default, and no WMDS component sets it: only the app knows whether a small button sits inside a card or in its header.
- **Search** is 36, 44 and 48px (it was 40, 44 and 56), with a real Button size inside. **MoreMenu**'s avatar is 44px and the picture fills it (it was a 36px picture in a 40px circle). **Carousel**'s buttons on a picture are 36px (32). **ReorderList**'s arrows are 36px with a mouse (32) and 44px on touch. **FilterPanel**'s sheet buttons are 44px (36), as in Dialog.Footer.
- **One tap area:** `src/lib/tapArea.ts`.
- **Size names do not change here**, and the tier values in `clusterScale.ts` stay: Badge, PageHeader and Avatar read them too.

## Amendment: one set of size names (2026-12-26)

`sm` was 28px on some controls and 36px on others. They now all use **Button**'s names, and the names in the sections above are replaced by this table. No height, padding or text size changes.

| `size` | Height | Controls |
|--------|--------|----------|
| `xs` | 28px | Button, IconButton, MoreMenu, SegmentedControl, Chip, Tab, Switch, Checkbox, Radio |
| `sm` | 36px | The same, and Input, TextArea, Select, Combobox, Search |
| `md` | 44px | Button, IconButton, MoreMenu, SegmentedControl, Chip, Tab, Input, TextArea, Select, Combobox, Search |
| `lg` | 48px | Button, IconButton, MoreMenu, Input, TextArea, Select, Combobox, Search |

**CodeInput** is the exception: its `md` and `lg` cells are 56 and 64px. A **TextArea** holds several lines, so it is taller: at least 80, 96 and 112px.

- **SegmentedControl**, **Chip**, **Tab**: `sm` → `xs`, `md` → `sm`, `lg` → `md`. **Switch**, **Checkbox**, **Radio** and the two groups: `sm` → `xs`, `md` → `sm`. The default keeps its 36px and is now `sm`.
- **No alias.** An old `sm` would mean two heights. An old `lg` (and `md` on Switch, Checkbox and Radio) fails the type check.
- **Cluster tiers** follow: `xs`, `sm`, `md`, with `--cluster-height-xs`, `-sm`, `-md`. Badge, PageHeader and Avatar read the new tier for the same height.
- **Not renamed**, because the name is not one of the four heights: Badge, Avatar, Kbd, **IconButton** `inset` (20 / 24 / 28px, a part of a Chip or a field) and `2xs`, and **CodeInput** (cells of 56 and 64px).

## Consequences

- Card header clusters: **`Chip xs` + `IconButton xs`** share 28px; **`Chip sm` + `IconButton sm`** share 36px (first written as `Chip sm` and `Chip md`)
- **Button `sm`** moves from 32px → **36px** (now cluster **sm**) — intentional alignment break for early catalog
- New header/toolbar patterns must reference Foundations → Cluster pairing table
- Tab organism (when shipped) should use cluster scale for segment controls

## Related

- ADR-0003 — cluster **md** (first named **lg**) = 44px touch target
- ADR-0007 — spacing base
- ADR-0010 — page grid spine (orthogonal to control clusters)
