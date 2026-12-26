---
bump: minor
---
**Controls: one set of size names.**

- A size name now means one height on the controls that share a row: `xs` 28px, `sm` 36px, `md` 44px, `lg` 48px. **Button**, **IconButton**, **MoreMenu**, **Input**, **Select**, **Combobox** and **Search** already had these names and are unchanged. **CodeInput** is the exception: its `md` and `lg` cells are 56 and 64px. A **TextArea** has the names of the fields and is taller, for its several lines.
- **SegmentedControl**, **Chip** and **Tab.Group** (the filter chips of **ChipFilterGroup** too) take `xs`, `sm` and `md` for the heights they called `sm`, `md` and `lg`. The default is still 36px, now named `sm`.
- **Switch**, **Checkbox** (and **CheckboxGroup**) and **Radio** (and **RadioGroup**) take `xs` and `sm` for the rows they called `sm` and `md`. The default is still 36px, now named `sm`.
- Only the names change. Height, width, padding and text size are the same to the pixel.
- The cluster scale has the same names: the tokens `--cluster-height-xs`, `--cluster-height-sm` and `--cluster-height-md` (28 / 36 / 44px; `--cluster-height-lg` is gone), and `clusterTiers`, `buttonSizeForCluster()`, `iconButtonSizeForCluster()` and `avatarSizeForCluster()` take `xs`, `sm` and `md`.

### Consumer actions

- Rename the sizes in the same commit as the version bump, once. Doing it twice moves a control two steps.

  | Control | was `sm` | was `md` | was `lg` | no `size` |
  |---|---|---|---|---|
  | **SegmentedControl**, **Chip**, **Tab.Group** | `xs` (28px) | `sm` (36px) | `md` (44px) | no change (36px) |
  | **Switch**, **Checkbox**, **CheckboxGroup**, **Radio**, **RadioGroup** | `xs` (28px) | `sm` (36px) | – | no change (36px) |

- Go from the smallest up, finishing each step in the whole app before the next: every `sm` to `xs`, then every `md` to `sm`, then every `lg` to `md`. Each name is then free before it is used again, and nothing is moved twice. Change these controls only: a **Button**, **Input**, **Badge** or **Avatar** beside them keeps its size.
- The type check finds only part of it. An old `lg` on **SegmentedControl**, **Chip** or **Tab.Group**, and an old `md` on **Switch**, **Checkbox** or **Radio**, no longer compile. An old `sm` on any of them, and an old `md` on **SegmentedControl**, **Chip** or **Tab.Group**, still compile and **draw one step larger** (28px becomes 36px, 36px becomes 44px). Search for those by hand, also in variables (`size={phone ? "lg" : "md"}`), in objects passed to `createElement` or cast with `as never`, and in tests that match the source text (`/size="sm"/`).
- An old top size hidden from the type check (in an object cast with `as never`, or from untyped data) is not one step larger: it matches no size, so the control is drawn without a height or padding of its own. That is an old `lg` on **SegmentedControl**, **Chip** and **Tab.Group**; an old `md` on **Switch**, **Checkbox** and **Radio** loses its box or track.
- The `data-size` attribute on **SegmentedControl** and **Chip** changes with the name, also without a `size`: it was `data-size="md"` and is now `data-size="sm"`. A CSS selector or a test on the old value stops matching without a warning. **Tab**, **Switch**, **Checkbox** and **Radio** have no such attribute.
- Do the same for `--cluster-height-*` and the cluster helpers, if the app uses them.
- Re-copy the patterns whose Show code has a new size name, or rename the size in your copy: **Accordion → Pattern — flush**, **Card → Pattern — header band chart card**, **ChatDock → Pattern — start a project gate**, **Checkbox/CheckboxGroup → Pattern — option counts**, **Chip → Pattern — picked tags**, **Combobox → Pattern — tag picker**, **Kbd → Pattern — numbered choice keys**, **MoreMenu → Pattern — Card header cluster**, **PageHeader → Pattern — app header** and **Pattern — toolbar header**, **Tab → Pattern — page tabs as a pill**, **TaskRows → Pattern — tag chips**, **Foundations/Scroll fade → Pattern — horizontal rail**.
