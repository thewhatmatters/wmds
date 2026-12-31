# Changelog

Every release of `@thewhatmatters/wmds` is listed here, newest first.

- **Versions follow semver.** While the major version is `0`, a minor bump (`0.3.0`) can break an app and a patch bump (`0.2.1`) does not. Apps depend on `^0.2.0`, which accepts patches only.
- **Every release has a Consumer actions section**: the exact steps an app takes when it moves to that version. It says **None** when there are none. Agents upgrading an app read every Consumer actions section between the old and new version, oldest first.
- **Pasted patterns:** when a release changes a **Pattern — …** story's Show code, it is named under Consumer actions so apps re-copy it.
- **How to add an entry** (contributors): don't edit this file on a feature branch. Add a release note as `changes/<topic>.md` (format in `changes/README.md`). The release step, `npm run release:prepare` on its own **Release 0.x.y** branch, folds every note into one new entry here and bumps the version once. `npm run check:changelog` checks this file and the notes.

## 0.12.3

**Charts: the short numbers at the left say exactly the value of their line.**

- **Chart.Cartesian** without `yTickFormat` (fixed, in every app): numbers from 10,000 were rounded to one decimal when they still differed, so the line at 10,050 said "10.1K" and the one at 10,005 "10.01K". Each now takes the decimals its own value needs and no more: "10K", "10.05K", "10.005K". The plot makes room for them as before. Numbers that were exact already do not change, and neither does an app's own `yTickFormat`.

**Charts: small numbers at the left are right.**

- **Chart.Cartesian** without `yTickFormat` (fixed, in every app): numbers under 10,000 were rounded to whole ones, so counts up to 1 said "0 0 0 1 1 1" and a rate up to 1 did too. When every value drawn is a whole number, references included, only whole numbers now get a label ("0", "1"), and the grid lines between them go in the charts where labels were wrong. When a value has decimals, each label says its line: "0", "0.2", "0.4".
- Charts whose labels were right keep their labels and lines, and so does a chart with its own `yTickFormat`.

### Consumer actions

- None.

## 0.12.2

**Charts: long numbers at the left are whole at every text size.**

- **Chart.Cartesian** (fixed, in every app): numbers at the left wider than the chart's margin, such as 10,010 or 1,204,000, were cut at normal text size. The plot now starts far enough in for the widest one, as it already did at larger text, and takes three fifths of the chart at most for it. A chart whose numbers fit keeps its margin and does not change.
- **Chart.Cartesian** without `yTickFormat`: where two short numbers read the same ("10K" for 10,010 and 10,020), they take just enough decimals to differ ("10.01K", "10.02K"). Numbers that differed already do not change, and neither does an app's own `yTickFormat`.
- In Firefox at larger text the plot starts 4px further out, as in the other browsers.

### Consumer actions

- None. An app that shortened its `yTickFormat` only to keep long numbers from being cut can pass them in full.

## 0.12.1

**SegmentedControl: options that open something. Popover: hung from another element.**

- **SegmentedControl** `SegmentedControl.Action` (new): an option that opens something and is never selected, such as a range that comes with a paid plan. Pressing it leaves `value`, the thumb and `onValueChange` alone. The arrow keys reach it without opening it; Enter and Space press it. Screen readers hear a button, not a choice, with what its icon means from `startLabel` ("90 days, Locked"). It goes in **Popover.Trigger** `render`. **SegmentedControl.Item** is unchanged. New pattern: **SegmentedControl → Pattern — locked options with a note**.
- **Popover** `anchor` on **Popover.Content** (new): the element the popover hangs from, in place of its trigger. Focus still goes back to the trigger. Without it nothing changes.
- **Popover** with several triggers: a press on another trigger keeps the popover open and no longer calls `onOpenChange(true)` a second time.
- **Popover** (fixed, in every app): a popover whose text is taller than the room left, with no control in its body, could not be scrolled with the keyboard in Safari. While it scrolls, that text is now a tab stop with a focus ring, named by the popover's title. The close button still has the first focus, and the stop goes away when the text fits.

### Consumer actions

- None.

## 0.12.0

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

## 0.11.15

**Chart.Cartesian: the tooltip no longer closes when the pointer is on one of its dots.**

- The dots the tooltip draws on a line (the previous period, an average, or a plain line chart) caught the pointer, so the tooltip closed and opened again as the mouse moved along the chart, and a tap on a dot closed it. They now pass the pointer on. The chart looks the same.

**FooterReveal: every link can be reached in a window lower than the footer.**

- In a low window (a phone on its side, a short window, large text) the footer stuck by its bottom edge, so its top stayed above the window and its first links could not be reached by anyone. It now comes out from its top, and the rest of it scrolls like any page. **FooterReveal.Brand**, **FooterReveal.Ruled** and an app's own footer, reduced motion too.
- Keyboard focus there scrolls until the page has left the footer, then only as far as the focused control needs, clear of a pinned **SiteNav**.
- A window as high as the footer or higher is unchanged.

### Consumer actions

- None.

## 0.11.14

**FooterReveal: a control that takes keyboard focus comes out from under the page.**

- A link or button in the footer could take keyboard focus while the page still covered it, so the focus ring was nowhere to be seen. Tabbing into **FooterReveal.Footer** now goes to the end of the page, where the footer is out and sharp. The same for **FooterReveal.Brand**, **FooterReveal.Ruled**, an app's own footer, and reduced motion.
- Mouse and touch are unchanged: a press never moves the page.

**MoreMenu: a long handle among other words stays whole when it fits on the line.**

- A row's `label` or `description` that holds a long handle and other words ("@thesunday.supper_club.austin_tx stopped updating") evened out its lines, and broke the handle to do so although it fitted. Such a text now fills each line first. A row with a handle alone, and a row without a long handle, wrap as before.

**CodeInput, CopyField, Checkbox, ChatDock.Gate, VideoPlayer (`playRef`): a ref function's cleanup runs.**

- In React 19 a ref function may return a cleanup. These five never ran it, and called the function with `null` instead, as **Input** did before 0.11.13. Now the cleanup runs once when the element goes. Ref objects, and ref functions that return nothing (called with `null`), work as before.

**MoreMenu, SegmentedControl: the full form comes back when there is room again.**

- The account button of a **MoreMenu** with `avatar.label` hides the name when it doesn't fit. When only a box around it got wider, or a neighbour gave way, the name stayed away until the window changed size. It now comes back at every change of room. The same for a **SegmentedControl** `layout="hug"` whose options had gone one per row.

**Chart: an open tooltip no longer makes a phone page too wide.**

- With the tooltip of a bar or a point just left of the middle open, a page 340 to 430px wide got up to 51px wider and slid sideways: the panel was moved back into the chart, the box around it was not. Now they move together. The panel stands where it did.

**VideoPlayer: `ground={false}` for a box that has its own grey.**

- The player's frame has a grey of its own behind the picture. In a box with a ground (`bg-neutral`) a cover that didn't load showed two greys. `ground={false}` leaves the frame's out, the same prop as on **EmbedPlayer**. Without it nothing changes.

### Consumer actions

- If a **VideoPlayer** sits in a box with its own ground, add `ground={false}` to it. Keep the box's ground at every width.

## 0.11.13

**Chart.Legend: a dot for the key of the pins in high contrast.**

- **`pinsKey: true`** on a series entry (also an option of **`chartBarSeriesEntry`**) says that a legend entry is the key of the chart's pins ("Pins mark the day you posted"). In forced colours (Windows high contrast) its key is an 8px dot in the text colour, in the same 8px box, so it differs from the bars' grey square and nothing in the row moves. In every other mode, and without the field, the legend is as it was.

**Chart.UnitGrid, Chart.Heatmap, Chart.DistributionStrip: the tooltip is whole on small phones.**

- Near the middle of these charts, in a window of 320 or 360px, the window cut the start of the tooltip (up to 46px). Such a tooltip now moves to the edge of its chart, as the tooltip of a line or bar chart does. A tooltip that fits beside its mark stays exactly where it was.

**Input, TextArea, Search, Select: no false warning about a missing name.**

- The console said "Provide `label`, `aria-label`, or `aria-labelledby`" for a field that a label of the app's own names: a `label` with `htmlFor`, a `label` around the field, or **Field**'s. Now it looks at the page first and warns only when nothing names the field, once instead of on every render (in an effect, so not in the server's log). The fields themselves are unchanged. A label that is empty, or holds only a picture with `alt=""` or an empty `aria-label`, is no name. **Combobox** still asks for `label` or `aria-label`: its list takes its name from them.

**Input, TextArea: a `ref` function's cleanup runs.**

- In React 19 a `ref` function may return a cleanup. **Input** never ran it, and called the function with `null` instead. Now the cleanup runs once when the field goes, and the function isn't called with `null`. Ref objects, and ref functions that return nothing (called with `null`), work as before. **TextArea** already ran the cleanup and still does, now through the same code.

**Tooltip, Popover, HoverCard, Toast: no frame at the old place under reduced motion.**

- With reduced motion, an open **Tooltip**, **Popover**, **HoverCard**, or **Toast** `above` an element was drawn for one frame at its old place each time what it sits by moved (a scroll, a change of size). Now it moves in the same frame, as it does with motion on. The fades are unchanged.

**MoreMenu, Notice: a long handle breaks after a dot or an underscore.**

- A handle or an address that doesn't fit on its line in a **MoreMenu** row (`label`, `description`) or a **Notice** `title` broke in the middle of a word ("@mayasceramicsandglazes_portlan / d"). A word of 12 characters or more now breaks after a dot or an underscore when it has one, and the words after it go on in the same line. Such a word may also break there where it moved whole to the next line before ("We can't read @the. / sunday_club today"). A part that is longer than the line still breaks inside.
- The accessible name and the copied text are the same. It works for text given as a string.

### Consumer actions

- A legend with a key for the pins: add `pinsKey: true` to that entry.

## 0.11.12

**Chart tooltip: it stays at its point when the window gets narrower, and it never widens the page.**

- An open tooltip of **Chart.Cartesian**, **Chart.Heatmap**, **Chart.UnitGrid** and **Chart.DistributionStrip** kept the place it opened at when the plot changed size, so after the window got narrower it was beside the page and the page scrolled sideways. It now follows its bar, dot or cell.
- On a phone, the tooltip of a **Chart.Heatmap**, **Chart.UnitGrid** or **Chart.DistributionStrip** mark at the right end no longer makes the page wider than the screen.
- Where a tooltip opens, its size and its look are unchanged.

### Consumer actions

- None.

## 0.11.11

**Chart: the tooltip shows over a Dialog, Sheet, Panel or Popover.**

- **Chart.Cartesian**, **Chart.UnitGrid**, **Chart.DistributionStrip**, **Chart.Heatmap**: in a chart inside an open **Dialog**, **Sheet**, **Panel** or **Popover** the tooltip opened behind it. Now it goes where **Tooltip** goes: into that overlay, on the same layer (`z-50`), so it is above it, takes its theme and is not cut where the overlay's content scrolls. It stays at its point while the content scrolls or the overlay is still opening. On the page it has that layer too, so it is above a sticky header.

**Chart: the tooltip is solid.**

- **Chart.Tooltip.Content**, in every chart that shows it, and the bar callout: the panel is solid (`--color-background-popover`: white in light, dark in dark mode). Before, the lines, bars and axis numbers under it showed through a blurred, see-through panel. The border, the shadow, the corners, the padding and the text are unchanged.
- **Chart.Cartesian**, **Chart.UnitGrid**, **Chart.DistributionStrip**, **Chart.Heatmap** in a part of the page with its own `data-theme` (a kit in `studio`, a dark section): the tooltip has that theme's colours, dots, corners and shadow, on the page and in an overlay, and follows when the theme changes. Before, it had the page's: a light panel with a blue dot on a dark kit with an amber line. With no `data-theme` around the chart, or only one on `<html>`, nothing changes.

**Notice: three variables for the error tone.**

- **Notice** `tone="error"`: the fill reads `--notice-error-ground`, the copy (`children`) `--notice-error-body` and the underline at rest of a **TextLink** in it `--notice-error-underline` (`currentColor` for the link's own colour; on hover the underline is the link's colour as before). Without them all three keep the colours they had, in every theme and on every **Band** tone. **TextLink** outside an error notice is unchanged. The title, the icon, the border and the other tones don't read them.

**Tab: the Tab key reaches a group with nothing selected.**

- **Tab.Group** whose `value` matches no tab (an account page under the app's tabs): the Tab key skipped the whole group. Now it reaches the first tab that is not disabled, and the arrow keys go on from there. Nothing is selected until an arrow key, Enter, Space or a click. With a selected tab, and to the eye, nothing changes.

### Consumer actions

- None. If you raised `.visx-tooltip` with your own `z-index` to get it over a dialog, remove that rule.
- None. To change every error notice in an app, set the variables in the same rule as its theme (CONSUMING.md → Error notices).

## 0.11.10

**AlertDialog shows when there is more text.**

- **AlertDialog** has **Dialog**'s hairlines while its text scrolls: above the buttons while text sits under them, and under the title while text has scrolled under it. There are none when everything fits. Nothing moves: size, padding and focus are as they were.
- **Dialog**: the hairline above the footer comes back when content is added, or the window gets lower, while the body is scrolled to its end. Before, it waited for the next scroll.

**Charts read in Windows high contrast.**

SVG keeps its own colours in forced colours (`forced-colors: active`), so a chart kept the theme's: dark labels and lines on a black page. Every **Chart** part now takes the system's colours there; nothing changes in normal colours.

- **Chart.Cartesian**: labels, the first line, the emphasised bar, pins and the previous period are the text colour, bars at rest a step quieter, the grid quieter still. Days without data show stripes, not a solid block.
- **Several series**: the first two differ by shade, and from the third each line has a dash of its own, the same in **Chart.Legend** and the tooltip. This follows the series' place in `config`, whatever `color` it has.
- `calloutTone="inverse"` is the normal callout there, a page-coloured panel with an edge, and `fill="velocity"` on **Chart.SegmentedBar** has no fade, so its end is clear.
- **Chart.CalendarHeatmap**: five even steps from the page to the text colour, each square with a 1px edge, in the legend too. The focused day and the picked week have their own outlines.
- **Chart.Heatmap**, **Chart.UnitGrid**, **Chart.SegmentedRing**, **Chart.SegmentedBar**, **Chart.DistributionStrip** and the legends show their marks and keys. In a unit grid the third part and later are hollow squares, so keep to three parts there or name the shares in text.

**Tooltip, Dialog, AlertDialog, Sheet and Panel have an edge in Windows high contrast.** Forced colours remove the fill and the shadow they stood out with, so a tooltip's words stood on what was behind them, and a dialog or a **Popover**'s phone sheet ran into the page. Each is now a filled box with a 1px line inside the edge there. The sizes are the same, and nothing changes in normal colours. The lines over and under a dialog's body show only while something scrolls, as in normal colours.

### Consumer actions

- None.

## 0.11.9

**Reduce Motion: chart labels and a tab's info button are drawn in place from the first frame.** With Reduce Motion on, an app's CSS gives every element a 0.01ms transition, so a size read or drawn right after a change is the old one for a few frames. Where things come to rest is the same as before, and nothing changes with motion on.

- **Chart.Cartesian**: at larger text the plot gives up room for its left numbers. The date labels moved at once and the plot a few frames later, so the labels stood about 10px beside their bars in between. The plot, its bars and its labels now move together.
- **Stat.Tab** in a `divided` row: when the info button goes after the label's last word, it no longer shows 15 to 25px beside its place first.

### Consumer actions

- None.

## 0.11.8

**EmbedPlayer: one grey in a box that has a ground of its own.**

- **EmbedPlayer** `ground` (default `true`, the look of today): `ground={false}` takes the grey behind the picture away. The grey is see-through, so in a box with `bg-neutral` the two added up to a second, darker one: beside a picture that doesn't fill the frame, and where there is none.
- **Pattern — linked videos in a dialog**: the player has `ground={false}`, and the box of a wide video keeps its `bg-neutral` on phones.

### Consumer actions

- Where **EmbedPlayer** stands in a box with `bg-neutral`, add `ground={false}` and keep the box's `bg-neutral` at every width (take `max-sm:bg-transparent` off it).
- Re-copy **Components/EmbedPlayer → Pattern — linked videos in a dialog**, or make those two edits in your copy.

## 0.11.7

**Chart.Cartesian: the tooltip lies over the post pins.** A pin, dot or picture, was drawn on top of a tooltip that covered it, so it could stand before a number in the tooltip. The chart now keeps the order of its own layers (pins, no-data pills, the callout) to itself. Nothing moves.

### Consumer actions

- None.

## 0.11.6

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

## 0.11.5

**MoreMenu: several accounts in the avatar menu.**

- **MoreMenu** `groups` (new, in place of `items`): rows in groups, each with an optional small `label` and a hairline between them. A row with `selected` (`true` or `false`) is a choice, spoken as checked or not; a row without it is an action, also in the same group. New type `MoreMenuGroup`.
- **MoreMenu** rows take `description`, a second line that wraps and is read with the label, and `disabledReason`: with `disabled`, the arrows stop on the row, a **Tooltip** says why on hover, focus and a tap, and the menu stays open. A `disabled` row without a reason is skipped, as before.
- **MoreMenu** `avatar.label` (new): the open account's name and an arrow beside the picture. It is cut with "…" when there is little room and goes when there is less.
- **MoreMenu** menus are as tall as their rows while the window has the room, in place of 240px at most. A menu of up to five rows looks the same at normal text size; a longer one, or one at larger text, shows more rows before it scrolls.
- **MoreMenu** opens on the checked row when there is one (`selected`), by keyboard and by pointer, and brings it into view. It opened on the first row, so Enter twice on the button could change the choice. Without a checked row nothing changes.
- **MoreMenu** menus that don't fit the window end in the middle of a row, so it shows that there is more. In a very low window the menu covers its button to show one whole row.
- **MoreMenu**, **Tab** More, **Breadcrumb** and **SiteNav** More: in a menu that scrolls, the arrow keys now bring the active row into view. It could be out of sight.
- **Dropdown.Item** takes `description` too.
- New: **Components/MoreMenu → Pattern — account switcher in the avatar menu**.

### Consumer actions

- None. To use the switcher, paste its pattern; give the flex parents of the avatar button `min-w-0`, and put the whole name in `aria-label`.

## 0.11.4

**EmbedPlayer: one grey behind a picture.**

- Fixed: **EmbedPlayer** has the same grey ground as **Dialog.Body** `media` and a card (`bg-neutral`), where it was a darker one. A picture that doesn't fill its frame, or a video without one, no longer stands in a second box.

### Consumer actions

- None.

## 0.11.3

**Keyboard focus shows in Windows high contrast.**

- **Every control's focus ring** was a shadow, and forced colours (`forced-colors: active`) remove shadows, so buttons, links, checkboxes, tabs and most other controls showed no keyboard focus there. The element that draws the ring now has a 2px outline in the system's Highlight colour in its place. It comes with the ring's colour (`ring-focus-ring`, `ring-error-focus-ring`, `ring-warning-focus-ring`, `ring-success-focus-ring`), so an app's own markup that uses those classes gets it too.
- **Button** and **IconButton** draw that outline inside their edge, so a tight parent can't clip it. The active row of **Select**, **Combobox**, **MoreMenu** and other menus, the active cell of **CodeInput**, the links in **FooterReveal** and the reduced-motion row of **ScrollHorizontal** have it as well.
- **Band** inside a `grid-page` drops its colour in forced colours, as every other surface does.
- Nothing changes in normal colours.

### Consumer actions

- None.

## 0.11.2

**EmbedPlayer: a place for another site's player.**

- **EmbedPlayer** (new): your still with a play button. Nothing is asked of the other site before the press; then its player takes the place of both, with nothing over it, and gets the focus. A new `src`, or closing, removes it. A side of the player that would be under 200px grows to 200px where there is room. Without a `src` only the still shows, whole and with no button. The other site gets your site's name, never the page's address (`referrerPolicy`). **Pattern — linked videos in a dialog**.

### Consumer actions

- None.

## 0.11.1

**Carousel: the arrows under the slides take a press over their whole height.**

- Fixed: with `controls`, the upper 20px of **Previous** and **Next** did nothing: the unseen room for the slides' shadow lay over them. The whole 44px takes a tap or a click now, as do the count and the Pause button of `autoplay`. Nothing moves or looks different, and a drag on the slides is unchanged.

**Combobox: in Safari a list a person scrolled stays where it is.**

- **Combobox**: in Safari, a list scrolled with the wheel or trackpad could jump back to its active row when the window got lower or higher while it was open. Safari can report the scroll before the wheel that made it, and the list then took the scroll for its own. It now stays where the person left it until an arrow key, typing, or the next open. **Select** and the action menus never did this.

### Consumer actions

- None.

## 0.11.0

**A dialog can take a kit's theme, put a picture or a video beside its text, and open from a round sign on a picture.**

- **Dialog** `container`: the element the dialog is placed in, in place of `document.body`. It takes everything set there (a `data-theme`, a brand kit, your own variables) and follows a change while it is open. Its "Discard changes?" and every **AlertDialog**, **Sheet**, **Panel**, **Popover** and **Tooltip** opened from it follow. Without it nothing changes. (#317)
- **Dialog.Body** `media` and `label`: one element beside the text. From 640px two columns, and only the text scrolls; below, one column and one scroll. On a phone on its side (from 640px wide, under 560px high) a dialog that is full screen on phones fills the window, with the footer under the text. At large text it is one column once the text would get less than 16rem. Turning the phone moves the parts and keeps them: a video plays on, focus stays. (#317)
- **IconButton** `emphasis="surface"`: a button on a picture, on the surface circle of the icon **Badge** in every theme (**Carousel**'s overlay arrows already looked like this). `size="2xs"`, for it only: 24px, with a 44 × 44px target. (#317)
- Fixed: **Carousel** `controls="overlay"` on slide 2 or later could fall back a slide when its box changed width, as in a dialog that goes to two columns or a phone that is turned. It keeps its slide, also with Reduce Motion on where the app's own CSS cuts every transition to an instant. (#317)
- **Dialog**, **AlertDialog** and **Sheet** that open scrolling as one (200% text on a phone): the title takes the focus with no focus ring, also after a key opened it. It is not a control; every control keeps its ring. (#317)
- New to copy: **Components/Dialog → Pattern — post beside its caption** and **Components/Button/IconButton → Pattern — open sign on a picture**.

**Slider and VideoPlayer: a video someone opens, with one bar on the picture.**

- **Slider** (new): one value on a thin track, by mouse, finger and keyboard. `onValueChange` tells every change, `onValueCommit` the last one once at the end; `valueText` is what screen readers say. **Pattern — value beside the track**.
- **VideoPlayer** (new): an upright video, whole and never cropped, with play or pause, position and sound. The app gives `source` (`pending`, `ready` with an address, or `none`) and one `action` for when there is no video. Time limits and retries belong to the app; `onFail` comes once per address. Not for moving backgrounds. **Pattern — post video**.

### Consumer actions

- Optional: a dialog opened from a part with its own theme gets `container={element}`, with the element kept in state (`ref={setKit}`). The element must have no transform, filter or containment, and must not sit under another part of the page.

## 0.10.4

**CopyField and TextLink can be disabled with a reason, CopyField can show a short link, and six fixes.**

- **CopyField** `displayValue`: the field shows it (`pitchkit.app/k/noor`); the button, and Cmd/Ctrl+C on the whole field, copy `value`. Screen readers hear "Copies https://pitchkit.app/k/noor"; `copyDescription` replaces those words (another language, or a masked key that should not be read out). Use it only when the short and the full address open the same page; show an address in full when shortening it would hide something, such as a tracking part.
- **CopyField** `disabled` and `disabledReason`: the button is `aria-disabled`, stays in the tab order and copies nothing; the value is dimmed. The reason is a **Tooltip** on the button: hover, keyboard focus and a tap. (#230)
- **TextLink** `disabled` and `disabledReason`: a link that can't be followed yet, dimmed, with no destination, still in the tab order, with the same reason tooltip. (#230)
- **Sheet**, **Dialog**, **AlertDialog**, **Panel** and **Popover** written inside a **Card** look the same as beside it. A **Sheet**, **Panel** or **Popover** in a `band` card took the card's band header, and its title sat too low.
- **Chart.Cartesian** bars: the last date label is centred on its bar. It ended at the bar's centre. A label that would run out of the chart moves in by only what sticks out.
- **Dialog**, **AlertDialog** and **Sheet** scroll as one also when the title, text and buttons take more than half of the panel (a phone at 200% text): the body had a small window between them. While a phone keyboard is open the layout no longer switches as its suggestion strip comes and goes. One that opens this way starts at the top on its title, as before; the title now shows the focus ring when a key opened it, and an **AlertDialog** no longer keeps focus on a Cancel that ends up under the edge when a font or the text size comes in just after it opens.
- **ConnectionList**: when a word of the name or the note doesn't fit beside the action (200% text, a narrow column), the action goes under the name, as on a phone. It lay over the end of the name. Where it doesn't fit beside the icon either (320px at 200%), the name goes under the icon and the default button stays inside the row. The row measures its own room. At 320px this also puts the action under the name at the normal text size.
- **Button** with a `status`, **Chart.DistributionStrip**, **Chart.Heatmap** and the chart axis colour follow a `data-theme` set on a wrapper: they kept the page's colours there. (#272)

### Consumer actions

- An app that placed its own bar labels to allow for the last one ending at its bar (`xTickValues`) can drop that.
- **ConnectionList** with your own `action`: give its **Button** `wrap`, so it stays inside the row at 320px and 200% text. **Pattern — connect an account** has it now; copy it again.
- Optional: use the new **CopyField** and **TextLink** props in place of a hand-made disabled copy button or link.

## 0.10.3

**CodeInput, InlineEdit, Progress and ErrorSummary: a long word in a message breaks inside its box.** At large text on a phone an email address in the message ran past the component and was cut off at the window's edge, as it did in the other fields before 0.10.2. A message whose words fit looks the same.

**Progress: its buttons stay on a small phone at 200% text.** After a failure "Cancel" ran past the bar and off the screen beside "Try again". Buttons that don't fit in one row now go under each other, with the same gap and at the same end, and a label longer than the row wraps. Where they fit, nothing changes.

**Progress: the label is always whole.** A label that doesn't fit beside the count now wraps instead of ending in "…", at every text size, and the count goes under it. A long word, such as a file name, breaks inside the row. On a phone at 200% text "Uploading photos" was cut to "Upl…". Where the label and the count fit on one line, nothing changes.

**Stat and Tab: right place and right number of tabs in apps with a reduced-motion rule of their own.** Only apps whose own CSS shortens every transition under "reduce motion" (`* { transition-duration: 0.01ms !important; }`) had these faults; without such a rule nothing changes, and no transition people see is gone.

- **Stat.Group** `variant="divided"`: in a narrow row at large text, a tab's info button could land over the end of the label's last word or 14px too far along. It is in its place.
- **Tab**: after a change of text size the row could show too many or too few tabs beside **More**. It shows the tabs that fit.
- **Tab** in a column that takes its width from the tabs: **More** could flash for a moment when the window or the text grew. It doesn't.

**Sheet: the title is on the close button's line.** It sat 9px above the middle of the close. The first line of the title, and a `headerStart` icon beside it, are now centred on the close, also when the title wraps, as in **Popover** and **FilterPanel.Sheet**. The close stays where it was. With a title alone the header keeps its height; with a `description`, or a title that wraps, it is 8px taller. The phone menu of **AppShell** is a **Sheet**, so its title moves too.

**Stat.Group `variant="divided"`: the focus ring of an info button is whole.** With a small `--stat-divided-inset` (12px), or in a narrow row at 200% text, the card cut the ring at the end or at the top. The ring is now drawn inside the button's circle, as the tabs beside it draw theirs, at every inset and text size. The button, its icon, the text and the 44px tap area stay where they were.

**Stat: the figures of tiles side by side stay in place when the text gets larger on an open page.** With info buttons in the tiles, enlarging the text after the page had loaded could leave too much room under the labels: at 200% the figures sat 56px too low, and at some widths they were no longer level. The room is now measured again once the buttons have moved. A page that opens with large text never had this.

**Stat.Group: a row with a long label no longer jumps in Chrome.** In a narrow row (a 320px phone), a tab with an info button and a label of more than two lines could switch between two layouts without end, and its row moved 40px up and down. It now keeps one layout. Safari didn't have this, and it had nothing to do with "reduce motion".

### Consumer actions

- **None.** A **Progress** with a long label is taller than before. If a test or a layout counts on the height of a **Sheet** header with a description, it is 61px now, not 53px.

## 0.10.2

**AlertDialog: when the whole panel scrolls, its text runs to the bottom edge,** as in **Dialog**. There was an empty 16px band under it (32px at 200% text). The space under the buttons is the same.

**Dialog, AlertDialog, Sheet: an error message always has room to show whole.** On a small phone at 200% text a message in the body (a **Notice** with `live`, `role="alert"`) could be taller than the space between the header and the footer, so its end was behind the buttons. The header, body and footer now scroll as one while such a message is there, as they already did when the body had under 6rem. Nothing changes where the message fits.

**Dialog, AlertDialog and Sheet: a field that takes focus is whole above the buttons.** With Tab or Shift+Tab a **TextArea**, or an **Input** with a "$" or a unit, could stop with part of its pill behind the footer or the header: the browser scrolls to the text inside the pill, not to the pill. The panel now scrolls the last bit. The focus ring of every control in the body has its room too (a tall notice the app focuses starts 4px under the header, not at its edge). A field taller than the room between header and footer stays where the browser puts it. Nothing changes until something takes focus, and a mouse press never moves the page. A `scroll-margin` of your own on `:focus-visible` works with it.

**A long word in a field's message breaks inside its box.** At large text on a phone an email address in an error ("Enter an email address, like name@example.com.") ran out of the tinted box and was cut off at the window's edge. It now breaks at the box's edge in **Input**, **TextArea**, **Search**, **Combobox**, **Checkbox**, **CheckboxGroup**, **Radio**, **RadioGroup** and **Switch**. A message whose words fit looks the same.

**FilterPanel.Sheet: the title is on the close button's line.** "Filters" sat 8px above the middle of the close. The first line of the title is now centred on it, also when the title wraps. The header keeps its height, and other sheets look the same.

**ReorderList: its stories show in the published Storybook.** Four of them stopped with React error 130. The cause was the bundler of our Storybook build (Rolldown 1.2.5), not the component, so nothing in the package changes. Apps built with Vite 8 or Next.js show the list correctly.

**Search: at large text on a phone the button goes under the field.** With the button beside it the field had no room to type at 200% text. Where the field would have under 6.5rem (104px, 208px at 200% text), the button now goes under it: as wide and as high as the field, 8px apart, with its whole label. It follows the component's own width, so it works in a narrow column too. At normal text on a phone, and wherever there is room, nothing changes. The Tab order is the same.

### Consumer actions

- **Only if your app has its own Storybook 10 on Vite 8 (or sets `strictExecutionOrder`) and it shows React error 130 for a ReorderList:** run `npm update rolldown`. 1.2.19 is fixed.
- **Check a Search in a narrow column (under about 250px with a long action such as "Use my location"):** its button can now be under the field, so the form is taller there.

## 0.10.1

**Button: a link that gets a `status` stays that link.** With `render={<a href />}` the `render` was dropped as soon as the button had a `status`, so a link was swapped for a button when its spinner started, and Safari lost the keyboard focus. It is now the same element at rest, while it waits, on success, on error and at rest again, and the focus stays on it. A link and a button with a `status` look the same.

- The first press follows the link. While it waits a click, a tap and Enter do nothing. It is still a link to screen readers, with `aria-busy` and `aria-disabled` while it waits, and Tab still reaches it.
- `render` with a `status` no longer warns on a pill. `external` with a `status` still does, and `layout="row"` and `layout="nav"` still take no `status`.
- See **Components/Button/Button → Reference — a link with a status**.

### Consumer actions

- **Remove workarounds** that kept a link from being swapped while it waits: a second element, or moving the focus back.
- **Tests** that look for a `button` while such a link waits: look for a `link`.
- **Put `onClick` on the Button**, not on the element in `render`: one on the element also runs while the link waits.

## 0.10.0

**Button: a button that gets a `status` only while it waits keeps its exact size.** It stays as large as it rests through loading, success and error, and nothing beside it moves, at every width and text size. The words ("Saving…") show where they fit beside the spinner. A short button ("Save") shows the spinner alone. Its name and the announcement still say the words. This replaces the rule from 0.9.14, where the button widened when its row had room. A label your app changes while it waits ("Disconnect" to "Disconnecting…") no longer widens it either.

It applies everywhere: **Dialog.Footer**, **AlertDialog**, and buttons outside dialogs. A button that has a status at rest (`status="idle"` with `statusLabels`) is still as wide as its longest status.

**The edge stays while it waits.** `outline` and `inverse-outline` keep their border in the same colour, and `secondary` and `inverse` keep their faint shadow edge. Before, the edge went away while the button waited. On success and error `secondary` and `inverse` keep their edge too. The border of `outline` and `inverse-outline` keeps its width there, so the size stays, but it is not drawn around the green or red pill. `ghost` has no edge and gets none. An `outline` or `inverse-outline` button that always has a status drew no border at all, not even at rest: it now has the same border as one without a status, so it is 2px wider than before.

**The waiting word is the button's own action** in every example: "Connecting…" on Connect, "Subscribing…" on Subscribe. "Saving…" is only for a save.

**Combobox**: in a list too low for one whole row and the line that says how many more there are ("Showing 10 of 24"), the line stands after the last row. It covered every row in a 320px window at 200% text. Lists with enough room look the same.

**Combobox**: from 640px the arrow keys keep the active row above that line. They moved it behind the line, so you picked a row you couldn't see. A picked row is clear of the line when the list opens, too.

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

**Dialog: nothing can be cancelled while it saves.** While the primary of **Dialog.Footer** has `status: "loading"`, Cancel and the close are off (dimmed, same size and place, `aria-disabled`), and Escape and a press outside do nothing. Before, "Discard" closed the dialog but the save went on, so the change was saved anyway. There is no "Discard changes?" during a save, and one that is already open goes away. When the status ends everything works again at once and the focus stays on the primary. In nested dialogs only the one that saves is held. `disabled` without a status changes nothing.

**AlertDialog**: Escape and a press outside do nothing while `confirmStatus` is `loading` either. Its Cancel and close were off already.

**MoreMenu** no longer breaks a short word. On a phone "Sorted by reach" opened a menu 91px wide that drew "Reach" as "Reac" and "h".

- The menu is as wide as its longest label with the icon before it and the tick after it, up to 8px from the window's edges. The menu's border, the tick's full 16px and a leading picture wider than an icon (an **Avatar**) were not counted.
- A word breaks only when the window itself is too narrow for it.
- A long action label is no longer held to 288px: it stays on one line while the window has room. The `header` is still held to 288px and truncates.
- The lists of **Select**, **Breadcrumb**, **Tab** and **SiteNav** More are measured the same way, so a list sized from its rows is a few pixels wider. A **Select**'s field keeps its width.

### Consumer actions

- **Check short buttons outside dialogs** that get a `status` only while they wait. If people need to see the words, give the button a status at rest: `status={saving ? "loading" : "idle"}` with `statusLabels`. It then keeps room for them from the start.
- **Check your waiting words.** Pass `statusLabels.loading` (**Dialog.Footer** `loadingLabel`, **AlertDialog** `confirmLoadingLabel`) that names the button's own action. Without one, a dialog says "Saving…" and an alert dialog "Sending…".
- **Re-copy** **ConnectionList → Pattern — connect an account** if you use it: its waiting word is now "Connecting…".
- **Tests that wait for a visible "Saving…"** in a short button: look for the button's name or the announcement.
- **Screenshots** of waiting buttons need new pictures.
**None.**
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
- **Give every save in a dialog a time limit** (for example `AbortSignal.timeout(20_000)` on the request) and clear the status when it ends. A save that never ends keeps people in the dialog.
- **Remove your own guards** that turned `unsaved`, `dismissOnEscape` or `dismissOnBackdrop` off during a save. They still work, but aren't needed.
- **A dialog that let people cancel a running save** with Cancel: put that action somewhere else, for example a "Stop" button in the footer's `start`.
None.

## 0.9.15

**AlertDialog**: `confirmLoadingLabel` sets the confirm button's words while `confirmStatus` is `loading` ("Deleting…"). Without it the button says "Sending…", as before.

**Badge**: `wrap` works on a `status` pill, with a `dot` or an `icon`. The usual height (28px, `md` 36px) becomes the least height, so a long label at larger text takes more lines inside the pill, and the dot stays beside the first one. A label that fits looks the same as without `wrap`. Before, `wrap` was ignored on a status pill and warned in the console.

**Chart.CalendarHeatmap**: month names keep at least a quarter of their text size between them (and never less than 4px), so at larger text two names don't read as one word. Before, the room was 4px at any text size. A name with too little room is hidden in place, as before. At normal text size nothing changes.

**Card.Header** in a band card, Safari: the info button stays with the title when its last word is so long that it breaks. At some widths the word filled the line and the button dropped to the next one alone. In a title that ends in a word of seven letters or more, the last letter is now in an element of its own; the heading's name and text are the same.

**Pattern — header band table card**, Safari: post titles are whole on a 320px phone. Safari's line breaking gave two of the five a fourth line, and the three-line limit cut them with "…". In a panel under 19rem wide (a phone under about 350px) the title now fills its lines; wider, nothing changes.

**CodeInput**: every cell always shows. Where the cells at full size don't fit (a phone at large text, a narrow column) they shrink together until each digit has 8px on both sides; when that is still too wide they take two rows. `groups={[3, 3]}` puts one group under the other without the divider, and a field with one group folds into two rows in its box. Before, the last cells of each group were cut off: at 200% text on a phone only the first and the fourth showed. It is still one input: typing, pasting, autofill and what a screen reader hears are the same. The plain field before the page's scripts run fits its digits to the same box. At normal text size the only difference is in a column narrower than the cells (under 320px for six `md` cells, under 392px for `lg`), where the last cell of each group was cut and is now whole.

**CopyField**: at large text on a phone the whole value shows. When a value that is cut would get less than 8rem beside the button in a field under 13rem wide, the button goes under it at the full width, and the value takes as many lines as it needs. Before, the value had almost no room (none at 320 wide and 200% text) and the button ran past the field. It is still one read-only field: focus selects all of it, Cmd/Ctrl+C and the "Press Cmd/Ctrl+C to copy." hint work as before, and `ref` is still the `<input>`. A value that is whole beside its button stays there, and at normal text size nothing changes.

**Dialog** and **AlertDialog**, Safari: a list inside keeps its place. A **Combobox** list you had scrolled went back to its top when the window got low (a phone keyboard at 200% text) and the panel started to scroll as one.

**Dialog** and **AlertDialog** (with `showClose`): a word of the title stays whole where the panel has room for it. When it would break beside the close ("Disconnec / t Instagram?" on a phone at 200% text), or run under it, the close takes the first line and the title starts below it on the full width. Where every word fits beside the close, and where a word is too long for the full width too, nothing changes.

**Dialog**, **AlertDialog** and **Sheet**: the close never covers text. When the title and the buttons leave the body too little room, the whole panel scrolls (a phone at 200% text, a window about 300px high or less at normal text size). The close then has a strip of its own at the top: only the button, with 8px over and under it, the same height at any text size, on the panel's own surface. The title starts under it, and nothing scrolls under the button. Before, the button lay over the text and hid the ends of words. Tab and Shift+Tab never put a field under it, and a notice that is taller than the panel starts just below it. At any one size an open panel keeps one layout, at every text size, and the layout is the same with a scrollbar that takes room (Windows, a Mac with a mouse) as without. Panels with a fixed header are unchanged.

**Popover** docs: the axe exception for its focus guards in Safari is now in WMDS's own Storybook, with tests that hold it to those elements. The guards have `role="button"` and no name on purpose, so VoiceOver's cursor lands on one and is sent on into the panel. Nothing in the package changes.

**SegmentedControl**: the options always fit their place. When they don't (a phone at large text), the side padding goes down to 8px; if that is still too wide, the options go one per row at the full width, each at least 44px tall, inside the same control. Before, the row ran past its card and the page scrolled sideways, and a `layout="stretch"` label was cut with "…". The sliding highlight, the arrow keys, Home and End work in both shapes. **Card.Header** `end` in a band card makes room for it: the control takes the band's width under the title. Where the options fit, nothing changes.

**SelectableCard**: at larger text, a list row with a picture gives its words the full width. When the words would get less than 8rem beside the picture and the mark (a phone at 200% text), the picture and the mark share the first line, at the size they had, and the words go under them in the same order. The whole row is still one checkbox. `list`, and `responsive` below `md`; grid cards are unchanged.

**TextSequence**, Safari: lines have the same height as in other browsers. Each line was about 10px too tall, so a two-line hero heading (**HeroTileStack**, **FooterReveal**) was 130px high in place of 111px at 1440.

### Consumer actions

None that every app has to take. Look at these where they apply:

- **Card.Header** tests: a Testing Library `getByText("Your recommendations")` no longer finds a **Card.Header** band title that ends in a word of seven letters or more. Use `getByRole("heading", { name: "Your recommendations" })`.
- If you pasted **Components/Card/Card → Pattern — header band table card**, copy it again, or add `className="@container"` to its **Card.Inset** and `@max-[19rem]:text-wrap` to the title's `line-clamp-3` span.
- **AlertDialog**: pass `confirmLoadingLabel` where the confirm does something other than send.
- **Badge**: add `wrap` to a status pill whose label may be wider than its place.
- **SegmentedControl** in your own flex row: the element around it needs `min-w-0` to be able to shrink.
- If you run axe in WebKit, leave out only `aria-command-name` on `[data-base-ui-focus-guard]`, as **Components/Popover** says.

## 0.9.14

**AlertDialog**: on a phone at large text the sides are 16px in place of 24px (in the reader's text size), as **Dialog**'s are, so a long word such as "Instagram" keeps its line. At 100% nothing changes.

**Button**, **Dialog.Footer** and **AlertDialog**: a button that takes a `status` while it saves stays the same element from rest to saving, failed and saved.

- Keyboard focus stays on it. Before, saving with Enter dropped the focus to the page, and it did not come back after a failure.
- Its resting label holds its place, whatever it is made of. A `label` or `children` made of elements ("Create link" in two spans) no longer lets the button shrink, or a stacked footer go side by side, while it saves. A **Button** with `status="idle"` and such a label shows it, not "Send".
- An app may change the label too while it saves ("Disconnect" to "Disconnecting…"). The label it rests with still holds the place, so the longer text widens the button only where the row has room.
- In Safari a form scrolled to its end no longer jumps by one button row when saving starts.
- `disabled` together with a `status` is `aria-disabled`, as it is without one: the button ignores presses and keeps the focus.

At rest every button keeps its size, and a button still grows for a status label longer than its own.

**Button** `wrap` now works with `status` and `statusLabels`: when the button is narrow (a phone at 200% text) the side padding gives way and every status label wraps between words, and the button keeps one size through all of them. When a word does not fit beside the spinner, check or cross, the glyph is alone and centred; the words stay in the button's name and are announced, and they no longer make the resting button taller. Before, the label stayed on one line and was cut at both ends. In a button wide enough for its labels, and without `wrap`, nothing changes.

**Chart.CalendarHeatmap** takes `legendStart`: a line of text at the start of the legend's line, with the legend at its end. The legend goes under the text when both don't fit, and below 768px the text sits under the legend. Without it nothing changes.

**Carousel** with `controls`: in a row under 14rem wide (a phone at 200% text) Previous and Next go on a line under the scrubber and the counter when they don't fit beside them. Before, "1 of 3" ran under Previous and the scrubber had no width. At normal text nothing changes.

**Chart.Cartesian**: at a text size over the browser's default the left axis numbers are no longer cut ("12,400" at 200%); the plot starts further in and a little lower to give them room, up to three fifths of the chart. When the first and the last date would print over each other on a very narrow plot, only the last shows. At the default text size nothing changes.

**Combobox**: in a list under 12rem wide (a phone at 200% text) a row's `end`, or its `description` with `descriptionPlacement="end"`, goes under the option's name when both don't fit on one line. The name keeps the row's width, so it no longer breaks into pieces ("Ba / kin / g"). Wider lists look as before.

**Combobox**: below 640px a list with more rows than fit never ends on a whole row, so it plainly goes on. It shows six and a half rows when there is room (it was up to 240px, about five), or ends halfway through an earlier row when there isn't. The arrow keys and a picked row far down leave half a row showing too, above the "N more" line when there is one. A list whose rows all fit shows them all. A list the person has scrolled stays where it is when the visible screen changes (the keyboard, Safari's bar, the phone turned); an arrow key or a new search brings the active row back. From 640px nothing changes.

**Dialog.Footer**: on a phone at large text the words decide the layout. Cancel and the primary stay side by side, in equal halves, while both labels fit; when one does not, each takes the full width, one under the other, and a label that is still too long wraps inside its button. At 200% "Cancel" and "Save" stay side by side in a full-screen dialog at 320 wide and in a card at 390, and stack in a card at 320, where they were circles before. The resting labels alone decide it: while a save runs, fails or is done, both buttons keep their place and size, and when "Saving…" does not fit beside its spinner the spinner is alone, centred (the button is still named "Saving…", and it is announced). **AlertDialog** `confirmStatus` follows the same rule. At 100% nothing changes.

**Dialog.Footer**: on a touch screen from 640px wide the 36px buttons (the actions and those in `start`) take taps in a 44px-tall area. They are drawn as before, and nothing changes with a mouse.

**Dialog**, **AlertDialog** and **Sheet**: a notice the app focuses while the panel opens (`tabindex="-1"`) and that is taller than what scrolls now starts at its first line, whether the whole panel scrolls or only the body under a fixed header. When the whole panel scrolls, it starts under the pinned close. Before, it could open on its last lines. With a fixed header, a notice focused in the same moment the panel opens also keeps the focus.

**Popover** and **Sheet**: 4px between the title and the description, in every panel that has both (a **Popover**'s phone sheet too). Before, the lines touched. The header is 4px taller, so what is under it sits 4px lower.

### Consumer actions

- **Button** with a `status`: a test that looks for the native `disabled` attribute should look for `aria-disabled="true"`.
- **Button** in a narrow column with a `status`, such as a sign-in form's main button: add `wrap`.
- **Chart.CalendarHeatmap**: optional. An app that moves the legend with a class (`md:contents md:[&>[role=group]]:order-1` around the chart) can drop the class and its wrapper and pass the text as `legendStart`. The text is caption size and muted; pass a `<span>` with your own type class to keep another size.
- Everything else: none.

## 0.9.13

**Dialog**, **AlertDialog** and **Sheet**: a tall header no longer takes all the room.

- When the header and the footer leave the body less than 6rem and the content doesn't fit (a long title on a phone at 200% text, a very short window), the title, the description, the body and the footer scroll together. The close stays in its corner, over what scrolls; nothing else in the panel can scroll, by `scrollIntoView` either. Before, the body could shrink to nothing and its buttons could not be reached.
- With enough room nothing changes: the header and the footer stay, the body scrolls between them. The panel changes over by itself when the text size or the window changes while it is open; the scroll position and the focus stay.
- A panel that opens that way opens at the top with its title in view. The title takes the focus (no ring; it is not a Tab stop), and Tab goes on from there. This holds whatever control asks for focus while the panel opens: `initialFocus`, `autoFocus` or the app's own `focus()`. A notice the app focuses (`tabindex="-1"`, not a Tab stop) keeps the focus and is scrolled into view, so the title may be out of view then. After the first key, press or scroll, or half a second, the app may move the focus as before. With a fixed header the first focus is the same as before.
- **Dialog**: a long title wraps, with the close on its first line. Before, it was cut to one line with an ellipsis.
- **Dialog** and **AlertDialog** have one more element between the panel and its header, body and footer (`data-dialog-scroll`, no box of its own while the body scrolls).

**Switch** `layout="settings"`: on a touch screen the row is at least 44px high, and a tap anywhere on it, label included, toggles the switch. It was 36px. Nothing changes with a mouse.

A word in the label that is wider than its room (200% text on a small phone) now breaks; before, it ran under the switch.

### Consumer actions

None, unless an app styles these parts itself:

- An app that styles a **Dialog**'s parts as direct children of the panel (`[&>header]`) selects them by attribute instead: `[&_[data-dialog-header]]`, `[&_[data-dialog-body]]`, `[&_[data-dialog-footer]]`.
- A list of settings rows is up to 8px taller per row on touch.

## 0.9.12

**Larger text: Switch, Notice, Button, the Toast pill and the calendar heatmap ring.**

- **Switch**: the track's height, the knob and its travel follow the text size like the track's width, so an on switch reads as on at 130% and 200% text (the knob ends 1px from the track's end, also right to left). At 100% nothing moves. The touch tap area is 44 × 44px in Safari as well: WebKit did not stretch the hidden checkbox, so it took 36px (`md`) and 28px (`sm`).
- **Notice** with a close: under 9rem (a 288px space at 200% text) the words go under the icon and the close, so a word such as "Beekeeping" stays whole. Without a close nothing changes.
- **Button**: `xs` and `sm` are least heights like `md` and `lg`, so a label that wraps (a narrow notice at 200% text) makes the button taller instead of spilling out of it. One-line buttons keep their height.
- **Toast** pill: when the buttons go under the words (very large text, a narrow window) they end as far in from the edge as the words start, not 5px from it.
- **Chart.CalendarHeatmap**: the chosen week's ring is placed again when the grid changes size (the text size, a face that loads late), so it stays on its column at 130% and 200% text.

**Select, MoreMenu and Breadcrumb menus stay inside the window.**

- A menu wider than the window allows (a phone at 200% text) is now at most the window less 8px a side, and its labels wrap. Before, a **Select** list at the end of a row at 320px with 200% text ran 37px past the right edge.
- A menu that fits keeps its width and stays 8px or more from the window's sides.

**PillGroup: the chosen pill takes the primary colour.**

- **PillGroup**: the chosen pill is filled with `--color-primary` (8.9:1 with its label in light, 5.1:1 in dark), like a primary **Button**. It was the WhatMatters navy (`--color-brand`), which stood beside a slate button in the same card.
- **PillGroup.Item** sets its own label size, 14px (`text-sm`). It took the page's, usually 16px.

**At 320px with 200% text: Stat, PriceList, RankedBars, chart labels and a Button `wrap` reflow instead of cutting or overlapping (issue 163).**

- **Stat.Group** `variant="divided"`: when a cell would be under about 7rem (the row under 14rem), the row goes to one column with a rule between rows, so labels, figures and info buttons stay in their cell.
- **Stat** at larger text: a `divided` cell in that one-column form, and a tile narrower than 14rem, keep their padding in px (16px; a 20px `md` tile goes to 16px from 120% text), as **Notice** does, so a label word breaks only when it is wider than the cell itself. At normal text nothing changes.
- **Stat** with an info `action` (standalone, and `divided` cells): the button follows the label's last word, or moves to the next line, when the label is too narrow beside it — the label no longer runs under it. The room it needs is measured in rem, so it holds at 200% text. A word wider than the whole line (a wide face at 200% text) breaks inside it rather than run out of the cell.
- **PriceList**: under 14rem the price goes on its own line under the name and note, and names break only between words.
- **PriceList** and a `divided` **Stat.Group** now take their width from their parent: in a parent sized by its content (`inline-flex`, `w-max`, a flex row item with no width) they have none of their own and collapse.
- **Chart.RankedBars**: a long label wraps instead of ending in an ellipsis.
- **Chart.Cartesian** and **Chart.CalendarHeatmap**: an axis or month label that would touch one already shown is hidden in place (nothing moves); a Cartesian chart keeps its latest tick. The labels are measured again when only their size changes (the text size, a face that loads late).
- **Button** `wrap` (new, opt-in): in a narrow pill the side padding gives way and the label wraps between words, centred, in balanced lines; the size's height stays the least height.

**Toast: the action under the words, and messages in a list.**

- `toast.add({ actionPlacement: "below" })`: a card's action goes under the words, in line with them, as a filled **Button** (36px, 44px on touch), with the dismiss button on the title's line. `beside` stays the default and looks the same. A pill keeps its action beside the words.
- **Toaster** `layout="list"`: every message in full, one above the other, the newest on top. One that is there never moves for a new one. Three at most (`maxVisible`), and as many as fit in the window; the next one is read out at once and waits for room: a timed one closes unseen once its own time has passed, one with `duration: null` keeps waiting. At a top `position` the newest comes under the others. `stack` stays the default.
- A card's dismiss button takes taps on 44 × 44px on a touch screen. Nothing moves.
- A card with a title and no second line: the title is centred on the status mark and the dismiss button (it sat 3 to 4px higher). Cards with a second line look the same.
- In React StrictMode (`next dev`) a message that is there when the **Toaster** mounts is read out too.
- New pattern: **Components/Toast → Pattern — message that stays, in a list**. New types: `ToastActionPlacement`, `ToastLayout`.

### Consumer actions

None.
None.
- Remove a text size set on **PillGroup** only to get 14px labels.
- If a **PriceList** or a `divided` **Stat.Group** sits in a parent sized by its content (`inline-flex`, `w-max`, a flex row item with no width), give it or that parent a width.
- Otherwise none. Optional: set **Button** `wrap` on a pill that can get narrow (a bar on a phone, a card's call to action) — **Reference — a label that wraps in a narrow button**.

## 0.9.11

**MoreMenu inside a Dialog takes presses again.**

- **MoreMenu** in a **Dialog** (or any overlay whose layer takes no presses itself): a mouse or finger press on a row went through the menu to what is behind it, so only the keyboard could choose. Since 0.9.9.

### Consumer actions

- None.

## 0.9.10

**Card: an outlined card can draw a real 1px hairline.**

- **Card** `edge` (new, `variant="outlined"` only): `shadow` (default, unchanged) draws the edge with the theme's soft card shadow; `hairline` draws a real 1px `border-border` edge, the one **Popover** has, with the theme's soft lift under it. It prints, holds on a white card, and reads the same in every theme. In `report` and `pitchkit`, whose soft shadow is already a 1px edge, the lift is `none`, so the edge is never doubled. `cardEdges` and the `CardEdge` type are exported.
- New token `--shadow-soft-card-lift` (set to `none` in `report` and `pitchkit`; elsewhere it falls back to `--shadow-soft-card`).
- No look changes unless an app passes `edge="hairline"`.
- See **Components/Card/Card → Reference — outlined edge: shadow or hairline**.

**Carousel: arrows and count on the picture.**

- **Carousel** `controls="overlay"` (new value beside `true` and `false`): one slide at a time inside a box the app sizes and crops, with the arrows and the count ("2 of 5") on the picture. A swipe moves one slide at most; it never loops or plays on its own. The two arrows are the only tab stops, and Left and Right work from either. On a touch screen under 640px the arrows hide until one has focus.
- **Carousel** `labels.announcement(position, count)`: what screen readers hear when a slide comes to rest with `controls="overlay"`. Default "Slide 2 of 5"; return your own words for a slide whose picture is missing.
- New pattern: **Components/Carousel → Pattern — slides on a picture**.
- Every other Carousel is unchanged.

**Combobox: 36px rows with a start item under a mouse.**

- **Combobox**: with a mouse, a row with a `start` item (a 24px **Avatar**) is 36px, as a text row is — 38px row to row, so six rows fit in the 240px list (it was 40px). A touch screen keeps 44px rows. A `listHeight="lg"` list still ends halfway through a row, with or without start items.

**Dialog: the "Discard changes?" question has a close. Stat: tiles side by side keep their figures level.**

- **Dialog** `unsaved`: the "Discard changes?" **AlertDialog** now has the close (X) at the end of its title line, named by the dialog's `labels.close` ("Close"); it does what Keep editing does. Keep editing keeps the first focus.
- **Stat**: plain tiles side by side (siblings in one grid or flex row) stretched to one height keep their figures level when one label wraps and the next doesn't ("Typical reach" on one line beside "Engagement rate" on two, at 390px in paper, studio and report): the shorter label row takes the difference under it. It is right in the server render and the first paint (CSS) when the lines under the figures match; when they differ it is measured after mount. Tiles alone, not stretched, or with matching labels are unchanged.
- **Stat**: a plain tile's info button stays on its label's first line when the label wraps (it sat between the lines, about 10px lower than its neighbour's).

**Long words wrap inside their box: Combobox, Notice, Popover; a tall AlertDialog body scrolls from the keyboard.**

- **Combobox**: a row's label and the line in an empty list ("No tag matches …", "Suggest …") wrap, and a word longer than the list (about 30 letters at 390px) breaks instead of being cut at the list's edge.
- **Notice** (an **AlertDialog** `notice` at 320px with 200% text): a word longer than the line breaks inside the box instead of running past it. In a very narrow box the copy goes under the icon and the close, so ordinary words stay whole; the padding is 16px at every text size.
- **AlertDialog**: when its body is taller than the window (320px with 200% text) it scrolls and takes the focus in the tab order, so a keyboard can scroll it, as **Dialog.Body** does. Cancel keeps the first focus.
- **Popover**: a word longer than the title's line (200% text in a small popover) breaks before the close instead of running 14px under it.

**Select: Escape after a mouse press in Safari closes the list, not the dialog.**

- **Select** (and every list that keeps focus on its trigger): Safari doesn't focus a button on a mouse press, so a list opened with the mouse never got Escape or the arrows — Escape closed a **Dialog** or **Sheet** around it and lost the form. The trigger now takes focus as the list opens, so Escape closes the list only and focus stays on the trigger. **MoreMenu**, **Breadcrumb**, **Tab** More and **SiteNav** More already move focus onto their rows; **Combobox** is a text field; **Popover** moves focus into its panel. All are checked in WebKit by the new `npm run check:menus-webkit`.

**ReorderList: a list people put in their own order.**

- **ReorderList** (new), with **ReorderList.Item** and **ReorderList.Fixed**: rows of the app's own content with up and down buttons on each, and a six-dot drag handle for a mouse or trackpad (never on touch). Controlled: `order` in, `onOrderChange(order, move)` out, once per press or drop. A fixed row stays after the number of rows you give it while others move past it. Escape during a drag puts the row back and leaves the **Popover** or **Sheet** around it open. Moves are announced politely; `labels.moved` changes the words and `announce={false}` turns it off.

**Select: a round icon button that opens the list.**

- **Select** `appearance="icon"` (new) with `icon`: a 44px round button with the fill, hover and press of a secondary button, the glyph at its centre and no chevron (a theme button on a phone). It is still a listbox trigger, named by `aria-label`; keyboard focus draws the inset ring. Always the custom list, never `native`.
- New **Pattern — round theme button in a bottom bar** (`KitThemeButtonBar`).
- Nothing changes for selects that don't pass `appearance="icon"`.

**Sheet and the phone Popover: the line under the header can wait for scrolling.**

- **Sheet.Content** `headerRule`: `always` (default, as before) or `scrolled` — no line under the header at rest; it comes back, full width and in `border-emphasized`, while content is scrolled under the header. Nothing moves when it shows. The content starts 12px under the header's text, or under the close button's 44px tap area when that ends lower. Use it when the content starts with a line of its own, so the two don't stack.
- **Popover.Content** `headerRule`: the same option for the bottom sheet `phone="sheet"` opens. The anchored panel has no header line and is unchanged.

**Switch: the off track is filled grey.**

- **Switch** off: the track is filled with `border-control` (about 3.4:1 on white, 4.5:1 for the knob in dark) instead of the page colour, so an off switch reads as a control at a glance. The knob stays the surface colour.
- Not ready (`aria-disabled`): the same grey track at 50%, still focusable with its reason.
- On, sizes, the focus ring, and the error and warning outlines are unchanged.
- The switch's box is now exactly its track's width (32 × 28px `sm`, 40 × 36px `md`), so a settings row's switch ends on the row's edge instead of 2px past it. The touch tap area stays 44px tall and at least 44px wide.
- Right to left, the knob rests on the right when off and slides left when on, inside the track (it used to slide out of it).
- No WMDS component composes **Switch**; every Switch in an app changes look.

**Toast: above an element, a pill shape, and a time that stops.**

- **Toaster** `above`: show the toast above an element (a bar, or an open **Popover**, **Sheet** or **Dialog** through an element inside it) — centred, 12px over it, 16px or more from each side, next in the Tab order. Change the element and the toast fades out and in at the new place. `null`, no room above it, or a modal over it: the message is read out at once and the toast waits with its full time.
- **Toaster** `shape="pill"`: as wide as its words, 48px high, fully round, with 36px buttons. `card` stays the default and looks the same.
- A toast's own `shape` wins over the **Toaster**'s: `toast.add({ shape: "card", title, description })` shows a card in the place the pills use.
- `toast.add({ wait: false })`: when there is no place above the element (a dialog that stays open after the press), this toast shows at once at the Toaster's `position`, over the dimmed page. When the dialog closes, it fades out and comes back above the element for the time it has left. The others wait.
- Every toast stops its time while the pointer is on it or focus is inside, and starts the full time again after.
- `toast.focus(id)` moves focus to the toast's action. Focus goes back when the toast closes: to `returnFocus()`, or where it was. The same after a mouse press in Safari.
- New toast options: `announcement` (what screen readers hear in place of the words), `returnFocus`, `onClose`, and `tone: "loading"` (a spinner).
- A toast that loses its place while focus is in it gives focus back the same way, or takes it again when it shows. A long word in a card wraps instead of running over the buttons, and with very large text the buttons go under the words.
- Escape in a toast closes that toast only. A press on a toast no longer closes an open **Popover**.
- New pattern: **Components/Toast → Pattern — editing bar**. New type: `ToastShape`.

### Consumer actions

- None. To use the hairline, add `edge="hairline"` to a `Card variant="outlined"`.
- None. Code that reads the type `CarouselProps["controls"]` now also gets `"overlay"`; a wrapper that passes it on may need to narrow it to `boolean`.
- When you adopt `controls="overlay"` and run axe, exclude the rule `scrollable-region-focusable` for `[data-carousel-overlay] [data-carousel-viewport]` only. The row is left out of the tab order on purpose: the arrows beside it reach every slide.
None.
- None. To use it, paste **Components/ReorderList → Pattern — reorder list** or **Pattern — order in a popover**. In a panel whose side padding isn't 16px, set `--reorder-list-inset` to that padding.
- None. An app that clips a normal Select to its icon can switch to `appearance="icon"` and an `icon`.
- None. Every off **Switch** draws the grey track; check any screenshot tests that include one.
- None. Code that lists every `ToastTone` (a `Record<ToastTone, …>`) adds `loading`.

## 0.9.9

**Visible changes: look at these in your app before you ship it.** They need no code, but they change how existing screens look.

- **Dialogs:** the first line of a **Dialog** starts closer under the header (26px under the title from 640px and 22px below it; it was 44px and 32px). Check every dialog, and remove negative margins an app added for this.
- **Phone panels:** a **Popover** with `phone="sheet"` has a 17px title on the close button's line (it was 14px and higher). The desktop panel's title moves about 8px down, onto the same line.
- **Single number tiles:** a **Stat** on its own with an info button has its label at the top padding and its icon on the padding line (both sat 8 to 10px further in).
- **Avatars with a ring** (initials, the person glyph, the empty circle): 2px smaller on the outside. Photos are unchanged.
- **Popover** and **HoverCard** panels: a 1px edge and a softer, wider shadow.

**AlertDialog: an optional close button.**

- **AlertDialog** `showClose` (default `false`) adds the **Dialog** close — a 44px ghost **IconButton** with Lucide X, named "Close" (`closeLabel`) — at the end of the title's line, without growing it. It does what Cancel does (`onCancel`, then closes) and is off while Cancel is. Cancel keeps the first focus.

**Avatar: a one-colour logo in the text colour.**

- **Avatar** `logo` (with `appearance="filled"`): a one-colour logo file (an SVG, or a PNG with transparency) drawn as a CSS mask in the text colour, so it follows light, dark and kit themes — 22px in the 32px size (`smd`), 16px in the 24px size (`sm`), centred. Only the file's shape is used; its own colours never show. While the file loads the filled circle is empty; a file that fails (a mask has no error event, so Avatar loads it once more to check) shows the initials, or the `fallback`. Forced colours draw it in the system text colour. A file from another origin needs CORS (`Access-Control-Allow-Origin`), as every CSS mask does. A photo (`src`) wins over `logo`; `ring` ignores it. Named by `name`, or hidden with `decorative`.
- New: **Components/Avatar → Pattern — one-colour logo** (`BrandLogoList`).

**Avatar: the ring is drawn inside the named size. Visible change: every bordered avatar is 2px smaller on the outside.**

- **Avatar** `appearance="ring"` (the default) with initials, the person glyph or `fallback="empty"`: the 1px hairline was drawn outside the box, so a 32px avatar showed 34px and a 24px one 26px. It is now inside: the named size is the outer size at every size (20, 24, 32, 36, 48, 128px), the same as a photo; the initials and the glyph stay centred. Nothing around an avatar moves — the ring never took layout space — but the drawn circle is 1px smaller on each side.
- Unchanged: photos (they have no ring), `appearance="filled"` (no ring), the logo, and the presence dot.
- Where it shows in WMDS: **MoreMenu** account trigger without a photo, **Badge** `avatar` without a photo, and the patterns that use initials avatars — **AppShell** (sidebar and rail), **ChatDock** / **PromptBar** mark, **PageHeader** app header, **StickyHeader**, **LinkTile** source mark, **Avatar → Pattern — dropdown row**, **Guides/Profile typography**.

**Card: a pill shape.**

- **Card** `shape="pill"`: a fixed 28px corner whatever the theme sets for surfaces (16px by default, 20px in `studio` and `pitchkit`, square in `report`) — a floating bar or a short card. The radius knobs inside the card (`--radius-card-shell` 28px, `--radius-card-body` and `--radius-card-band` 26px, `--radius-card-inset` 22px) follow it, so a body well or an inset keeps the outer curve. `cardShapes` now lists `pill`.

**Card and Stat: top and bottom room apart from the sides, a label in the text colour, a figure size.**

- **Card** (layout): the knob `--card-inset-block` (default 16px, as before) sets the room above **Card.Header**, under **Card.Footer** and the edge **Card.Media** cuts through, apart from the side inset `--card-inset`.
- **Stat.Group** `variant="divided"`: the knob `--stat-divided-inset-top` sets a cell's top alone (default `--stat-divided-inset-block`, as before); a tab's info button follows it.
- **Stat** / **Stat.Tab**: `labelTone` `muted` (default, as before) / `primary` draws the label in the text colour at the same size and weight. The knob `--stat-value-size` replaces the `xl` figure's size (default 28px on phones → 36px from 1280px, as before).
- New export: `statLabelTones`, type `StatLabelTone`.

**Combobox: what a tag picker needs.**

- **Combobox** in a **Dialog**: a list below its field now ends above the dialog's footer instead of covering Cancel and Save. Lists elsewhere are unchanged.
- **Combobox** `listHeight="lg"`: the list runs to about 310px (default `md`, 240px, unchanged) and, when more rows match than fit, ends halfway through a row so it plainly scrolls.
- **Combobox** `listAppearance="floating"`: the list 8px under the field on the **Popover** edge (the `border` hairline and `shadow-floating`). Default unchanged.
- **Combobox** option `action`: a row after the results ("Suggest “Beekeeping”"), never filtered out and not counted. With no other match, `emptyText` and `emptyDescription` sit above it, the empty text in the full text colour, and the action row is highlighted.
- **Combobox** option `unavailable`: a row that is shown and reached by ↓ / ↑ but not picked by Enter or a tap (an "Added" tag) — `aria-disabled`, the muted text colour instead of 50% opacity, never the row a search highlights.
- **Combobox** `closeOnSelect={false}`: the list stays open after a pick, with the focus in the field.
- **Combobox**: a row's `end` text is part of its name ("Food, Added"); option `endLabel` gives the words when `end` is not text.
- **Combobox**: every new search (new text, not loading) highlights its first pickable row, with server results (`filter={false}`) too — before, only when the rows changed.
- **Combobox** and **Input** `labelEnd`: short muted text at the end of the label's line ("3 of 5"), tabular, also read as the field's description.
- New: **Components/Combobox → Pattern — tag picker**.

- **Combobox** in a **Dialog**: the list stays above the dialog's footer only while two rows still fit under the field; with a phone keyboard up it keeps to the visible area and stays below the field, as before.
- **Combobox**: clearing the text and pressing Enter now does what leaving the field does (with a pinned row it used to bring the old pick back). Opening the list and pressing Enter without typing still keeps the pick.

**Combobox: an unavailable state that stays focusable.**

- **Combobox** `unavailableReason`: the field can't take a pick now ("Remove a tag to add another"). The reason is the field's text (the placeholder, in the muted text colour on the muted fill, 4.5:1 or more) and its description for screen readers; the field stays in the tab order (`aria-disabled`, read-only), opens no list on a click or an arrow key, takes no typing, and an open list closes. `disabled` is unchanged and wins when both are set.

**Dialog: the body starts closer under the header.**

- **Dialog**: under the header (title and close), **Dialog.Body** — and a `description` or loose content — now starts 6px down instead of 24px (16px on phones), so the first line sits 26px under the title from 640px and 22px below it (was 44px and 32px). A dialog with no header keeps the full padding. **AlertDialog** is unchanged.

**Popover and HoverCard: a visible edge. Card: a floating variant.**

- **Popover** and **HoverCard** panels: a 1px `border` edge and the new floating shadow, `shadow-floating` (0 8px 24px black at 10% in light themes, 32% in dark ones), in place of the near-white edge and `shadow-soft-sm`, so the panel no longer melts into white cards behind it.
- **Card** `variant="floating"`: the same surface for a bar fixed over the page or a panel — `bg-surface`, a 1px `border` edge and `shadow-floating`.
- New token: `--shadow-floating` (`shadow-floating`).

**Chart.CalendarHeatmap: the steps rise on dark grounds themed on a wrapper.**

- **Chart.CalendarHeatmap**: with `data-theme="dark"` or `"studio"` on a section rather than on `<html>` (a kit theme), the steps ran backwards — one post a day was the brightest square and "4 or more" the dimmest — because the shades mixed toward the page's light ink and light muted surface. They now read the theme's own tokens, so each step stands out more from the card than the one before on every ground, the legend matches the squares, and "No posts" stays apart from the lowest step. Light themes, and dark set on `<html>`, are unchanged.

**Notice and Chip: actions that fit a narrow notice, and chips for picked tags.**

- **Notice**: in a notice under 24rem wide (a phone, or any notice at 200% text) the action row takes the whole width, under the icon too, so buttons stay inside the notice; wider, the actions line up with the copy as before. A button never grows past the row. On a touch screen the close button takes taps in a 44 × 44px area (the 28px circle is unchanged).
- **Chip** `appearance="filled"` (removable chips): the grey fill with no hairline, for tags picked under a field. Default `surface` is unchanged.
- **Chip** `removeLabel`: the remove button's name when `children` is not one string ("Remove Beekeeping, waiting"); before, such a chip's × was "Remove item". A removable chip whose children are not a string and has no `removeLabel` now warns in development.
- **Chip**: a removable chip's label that wraps lines up at the start, beside its ×. One-line chips look the same.
- **Chip**: on a touch screen the remove × takes taps in a 44 × 44px area; it reaches 4px past the chip's end, so keep at least 8px between chips.
- New: **Components/Chip → Pattern — picked tags**, **Components/Notice → Reference — actions in a narrow notice**.

**Menus inside a Popover, and an AlertDialog error.**

- **MoreMenu**: the menu now opens in a portal (the open overlay it sits in, else the page), so inside a **Popover** it opens at its trigger instead of somewhere else in the panel. It also flips above the trigger when it doesn't fit below and there is more room above, and its height stops at the screen's edge. Tab from an open menu moves on from the trigger, as before.
- **Popover**, **Sheet** and **Dialog** (and a **Popover**'s phone sheet): while a menu or list inside is open (**MoreMenu**, **Select**, **Combobox**), Escape and a press outside — on a sheet or dialog, a press on the scrim — close that menu and leave the panel open. The menu counts until the press is over (the click after it), so a press held for a moment behaves the same. With no menu open they close the panel as before.
- Menus (**MoreMenu**, **Breadcrumb**, **Tab** and **SiteNav** More): after a press outside closes a menu whose row had the focus, the focus goes back to the trigger, unless the press lands on a control or a link (which takes it). Before, the focus was lost with the row.
- **AlertDialog** `notice`: a **Notice** at the top of the body, above the description, for a confirm that failed. The description still describes the dialog.
- **AlertDialog**: when Cancel and the confirm don't fit side by side (200% text on a phone, a long label) they wrap onto lines of their own instead of running out of the panel.
- New: **Components/Popover → Reference — menus inside**, **Components/Dialog → Reference — alert dialog with an error**.

**Popover: the title sits on the close button's line.**

- **Popover.Content**: the title's first line is centred on the close (it sat about 8px higher). A longer title wraps under that line; the description follows it as before.
- **Popover** `phone="sheet"`: the bottom sheet's title is the dialog title (17px semibold, it was 14px), on the close's line too.
- Other **Sheet**s, **Panel** and the dialogs are unchanged.

**Chart.RankedBars: no hydration mismatch with reduced motion.**

- **Chart.RankedBars** `animate="initial"`: the server HTML starts each bar at zero, but a reader who prefers reduced motion got bars at full width on the first client render, so React reported a hydration mismatch (error 418 in production) and re-rendered. The first frame now depends on `animate` alone — bars start at zero on the server and on hydration — and reduced motion fills them at once (no duration). **Chart.SegmentedBar**, **Chart.SegmentedRing** and **Chart.Cartesian** were checked and hydrate cleanly; they are now covered by the same test.

**Chart.CalendarHeatmap: the hidden week table no longer widens a narrow page.**

- **Chart.CalendarHeatmap** with `table="hidden"` (the default): the screen-reader table of week totals had `sr-only` on the `table` itself, and a table ignores `width: 1px`, or `height: 1px`, so at 320px with 200% text the page scrolled sideways, and at any width the page had empty scroll room under the chart (about 500px for a year). The table now sits in an `sr-only` block. Nothing visible changes; screen readers read the same table. No other WMDS component puts `sr-only` on a table.

**Stat: a standalone info button lines up as in a divided cell.**

- **Stat** on its own (not in a **Stat.Group**) with an `action`: the 36px **IconButton** now overhangs the label row (8px up and down, 10px toward the end), as a `divided` cell's does. Its glyph ends on the padding line (24px from the edge in a 24px card, 20px on phones) and the label starts at the top padding, where before both sat 8–10px further in. The 44px touch layer is unchanged.

### Consumer actions

- None. To use it: `showClose` on **AlertDialog** — **Components/Dialog → Reference — alert dialog with a close button**.
None. A brand list with one-colour logos: pass `logo` with `appearance="filled"`, or paste **Pattern — one-colour logo**.
None. A layout that counted on the 2px outside the ring (an avatar overlapping a neighbour by exactly its ring) looks 1px further apart on each side.
- None. Code that switches over every `CardShape` value gets a third case, `pill`.
- None. To use them: `[--card-inset-block:1.25rem] xl:[--card-inset-block:1.5rem]` on the **Card**, `xl:[--stat-divided-inset-top:1.25rem]` on the **Stat.Group**, `labelTone="primary"` and `[--stat-value-size:2.25rem]` on a **Stat** — **Components/Stat → Reference — block insets, primary labels, a figure size**.
- None. A tag picker can paste **Pattern — tag picker** (`TagPicker`) in place of its own workarounds (a disabled "No tag matches" row, clicking the field to reopen the list).
- None. To use it: `unavailableReason={full ? "Remove a tag to add another" : undefined}` — **Components/Combobox → Reference — unavailable at a limit**.
- None. Remove any negative top margin or padding override an app added to pull a dialog's first field up.
- None. A bar built on `Card variant="surface"` with its own border or shadow classes can use `variant="floating"` instead.
- A removable **Chip** with a non-string label (an icon and two words): pass `removeLabel`.
- Picked tags under a field: `appearance="filled"`, or paste **Pattern — picked tags**.
- A test that finds an open **MoreMenu**'s menu inside its own container: look in `document.body` (the menu is in a portal now).
- A failed confirm in an **AlertDialog**: pass `notice={<Notice tone="error" live>…</Notice>}` instead of putting the error in `children`.
None.
None.
None.

## 0.9.8

**Dialog: an open list follows the card above a phone keyboard.**

With a phone keyboard up, a centred **Dialog** card moves with the visible area. When that area moved while the keyboard stayed up (the page scrolling under the keyboard), the card moved but an open **Combobox** or **Select** list stayed where it was and covered the field, until the next keystroke. The list now measures again once the card is at its new place, so it stays under the field, for a jump or for many small steps. While the card slides as the keyboard opens or closes, the list is placed again each frame before that frame is drawn, and once more when the slide ends. With reduced motion the card moves at once and the list moves with it.

**Dialog: with Reduce Motion on, an open list stays under its field above a phone keyboard.**

With the system's Reduce Motion setting on, the page's CSS gives every element a 0.01ms transition of every property. The **Dialog** overlay (whose padding places the card above a phone keyboard), the card's height cap and the **Dropdown** panel had no transition of their own, so each of them eased to its new place instead of jumping. An open **Combobox** or **Select** list then measured the card at its old place and covered the field. Each of the three now has no transition at all, so the card and the list are at their new places in the first frame after the move. If Reduce Motion is switched on while the page is open, the card no longer runs its slide either. Nothing changes with normal motion: these elements never eased before.

**Also in this release: everything listed under 0.9.7.** 0.9.7 was tagged but never published to npm, so 0.9.8 is the first published version with its changes:

- **Badge**: a 24px icon chip (`iconOnly` `size="md"`) with `emphasis`, `label` and a hover `tooltip`; `textSize="sm"` (12px sans at any size); ref and DOM props forwarded. **Tooltip** `repeatsTriggerName`.
- **Button** `endIconAppearance="plain"`.
- **Avatar** `size="smd"` (32px), `appearance="filled"`, `fallback="empty"`, `decorative`, and initials by grapheme from letters and digits only.
- **Stat**: a standalone Stat's info `action` takes taps in 44px.
- **Card** `variant="band"`: titles at one height, `end` controls on the inset's edge, info after the title's last word; **Card.Header** `info` opens on a tap.
- **Combobox** `options[].pinned`; a centred **Dialog** card moves above a phone keyboard.
- **Dropdown** panels keep their rounded corners beside a scrollbar.
- `marquee-track` pauses while its `group` carries `data-marquee-paused`.

### Consumer actions

None for the fixes above. Coming from 0.9.6, also take the 0.9.7 actions, repeated here:

- To show a post's type over its photo, copy **Components/Badge → Pattern — icon only over a photo with tooltip**.
- If you pasted **Components/Badge → Pattern — icon only over a photo with tooltip**, re-copy it: the rank is `textSize="sm"` (12px sans), not `mono`.
- An `aria-hidden` wrapper around an **Avatar** whose name is written beside it can become `decorative` on the Avatar.
- Code that matched `[data-end-icon=""]` on a Button matches `[data-end-icon]` or `[data-end-icon="square"]` instead.
- If an app added its own margin to line a band's `end` control up with the inset content, remove it.
- Apps that keep a fallback row at the top with their own filter can drop it and pass `pinned: true` on that option instead (re-copy **Pattern — pinned option** if you used a hand-made version).
- A test or style that read the menu's fill, edge, corners or shadow from the `listbox` / `menu` element reads them from its `[data-dropdown-panel]` ancestor now.
- To pause a marquee from the app (a dialog open over it, the app's own Pause), set `data-marquee-paused` on the element with the `group` class around the track and remove it to resume.

## 0.9.7

**Badge: a 24px icon chip with a name and a hover tooltip, for a post's type over its photo.**

- **Badge** `iconOnly` `size="md"` is a 24px circle with a 14px glyph. `sm` (the default) stays the 22px circle with a 12px glyph, so **TaskRows**, **Notice**, **Toast** and **SelectableCard** look the same.
- **Badge** `iconOnly` now takes `emphasis`: `surface` is the rank pill's fill (surface, ink glyph, no edge). The default `solid` is unchanged.
- **Badge** `label` names an icon-only badge: `role="img"` with `aria-label`, the glyph stays hidden. Without `label` it stays decorative (`aria-hidden`), as before.
- **Badge** `tooltip` (with `iconOnly` and `label`) shows the label in a **Tooltip** for a mouse: below the chip, end-aligned, no arrow, after the **Tooltip.Provider** delay. It adds no tab stop, never opens on touch, and screen readers hear the name once. `tooltip={{ side, align, arrow }}` moves it.
- **Badge** forwards its ref and DOM props (`data-*`, `aria-*`, pointer handlers, `title`) on every pattern, so it can be a **Tooltip.Trigger** `render` target.
- **Tooltip** `repeatsTriggerName`: for a tip that repeats the trigger's own name, the trigger gets no `aria-describedby` and the popup is hidden from screen readers.
- New **Components/Badge → Pattern — icon only over a photo with tooltip** (`PostTypeTiles`) and **Reference — icon only over photos at 390, light and dark**.

Patch, not minor: every new prop is opt-in and no existing Badge or Tooltip renders differently (checked against every Badge, TaskRows, Notice, Toast, SelectableCard and Tooltip story, light and dark).

**Button plain end arrow, Badge 12px text, Avatar 32px, filled initials, an empty state and emoji-safe initials, Stat info button tap area.**

- **Button** `endIconAppearance="plain"` draws `endIcon` as the glyph alone after the label, in the label's colour at the leading `icon` size. The default `square` (the accent square) is unchanged. `data-end-icon` now carries the appearance (`square` or `plain`) instead of an empty value. New **Pattern — plain end arrow**.
- **Badge** `textSize="sm"` sets 12px sans at any size (the 24px `md` pill with the 12px text `mono` uses), for every emphasis. The default follows `size` as before. **Pattern — icon only over a photo with tooltip** now uses it for the rank in place of `mono`.
- **Avatar** `size="smd"` is 32px, between `sm` (24px) and `md` (36px). `appearance="filled"` draws initials and the fallback glyph on the fill token with no ring, 12px semibold muted up to `md` (8.5:1 on the light page, 6.1:1 on the dark page, 5.3:1 on a dark card). The default `ring` is unchanged. `fallback="empty"` shows the circle alone, same size and ground, when there are no initials (a brand with no name yet, or a name of emoji only): no person glyph, decorative with a blank `name`, else named by it. The default `icon` (the person glyph) is unchanged. `decorative` hides the mark from screen readers (a photo gets `alt=""`; initials, the glyph and the empty circle get `aria-hidden`; a `presence` label stays) for a row that already writes the name beside it, so the name is read once — no `aria-hidden` wrapper needed. New **Pattern — filled initials**.
- **Avatar** initials are taken by grapheme from letters and digits only: "🍕 Pizza Co" gives PC, "👩‍🍳 Kitchen" KI, "Éclair Bakery" ÉB. Before, an emoji could give half a character, so the server and the browser drew different initials and React threw a hydration error (418). A name of emoji only ("🍕🍔") now gives no initials and shows the fallback.
- **Stat**: a standalone Stat's `action` button gets the 44px touch layer a `divided` cell's has (36px drawn, 44px tap on a coarse pointer), clear of the label and the value. Nothing moves.

Patch: every change is opt-in or invisible, and the defaults render the same.

**Card band: every title at the same height, end controls on the inset's edge, info after the last word; header info opens on a tap.**

- **Card** `variant="band"`: the title row is always 28px, with or without info or `end`, and the band's content starts 12px from its top, so a one-line title sits 16px down whatever the band holds — beside an info button, an aside, an `end` control, all of them or none — in a **Card.Group** and alone. A lone one-line band looks as before (52px, title centred). A band whose content is taller than one line moves 2px down inside it; a band without info or `end` whose aside or range stacks under the title gains 4px.
- **Card** `variant="band"` `end`: a control taller than 28px (a 44px **MoreMenu** text trigger, a 36px button) is centred on the title row and no longer makes the band taller (a band with one was 64px; it is 52px).
- **Card** `variant="band"` `end`: a control with no fill at rest at the end of the slot — a ghost **Button** `xs` / `sm` / `md`, a **MoreMenu** text trigger or kebab, a ghost **IconButton** — moves out by its own padding, so its label, chevron or glyph ends on the inset content's edge (the figures under it) at every width and in RTL. It was 13px short from `md` and 9px short below it. Its hover fill and focus ring stay inside the card. Filled and outlined controls (**SegmentedControl**, a secondary button) and a ghost `lg` button keep their place.
- **Card** `variant="band"` with `info`: the info button follows the title's last word 6px after it, also when the title wraps (it was after the widest line's box, 27–39px away on a phone) and never takes a line of its own, even after a word too long for a line. It stays outside the heading, so the heading's name is the title alone, and keeps its focus ring, touch area and tooltip.
- **Card.Header** `info` (a string, any header): the info button opens its tooltip on a tap as well as on hover and focus — a tap on a phone showed nothing — and a tap elsewhere or Escape closes it. On a touch screen the 28px button takes taps in a 44px square.

**Combobox: a pinned row. Dialog: a centred card moves above a phone keyboard.**

- **Combobox** `options[].pinned`: the row stays first whatever is typed (a fallback such as "First letter"). It is not one of the results: the read-out count, `maxResults` and the "N more" line leave it out. While someone types, the first match under it is the active row ("se" + Enter picks Sephora); with no match the pinned row is active and the live region says `emptyText` (the list shows the pinned row, not the empty line); with nothing typed the picked row is active, as before. Lists without a pinned row are unchanged. New **Pattern — pinned option** (`LogoField`).
- **Combobox** in a dialog (`role="dialog"` / `"alertdialog"`): the list stays below the field whenever about two rows (96px) fit there, and scrolls inside, so it never covers the field's label above a phone keyboard. Outside a dialog the placement is unchanged.
- **Dialog** (centred card, `phone="card"`): while a phone keyboard is up — the visible area at least 150px shorter than the window and a text field focused — the card moves to 16px under the top of what is visible and fits in it (its body scrolls), and slides back when the keyboard closes (at once under reduced motion). Pinch zoom, a short window and a browser bar sliding away don't move it. Open menus in the card follow it.
- `dropdownMenuPlacement` takes an optional fifth argument, `stayBelowAt` (px).

**Dropdown panels: a scrollbar keeps the panel's rounded corners.**

- **Dropdown.Menu**, **Select**, **Combobox**, **MoreMenu**, **Breadcrumb**'s folded path and the **Tab** / **SiteNav** More menu: with scrollbars always shown (macOS "Show scroll bars: Always", Windows, Linux), a long list drew its scrollbar square past the panel's top and bottom corners. The panel is now two elements: an outer panel (edge, corners, fill, shadow, position and max height; `data-dropdown-panel`) that clips, around the list that scrolls and keeps the `listbox` / `menu` role, its name, `id`, and the 2px inset. The panel's size, shadow and row positions are unchanged, and a list that doesn't scroll looks the same.
- **Dropdown.Menu**: `className` and `style` land on the outer panel; every other prop (`id`, `ref`, `role`, names, handlers, `data-*`) stays on the `ul`.

**marquee-track: pause it with `data-marquee-paused`.**

`marquee-track` (`motion.css`) paused only on hover and on focus inside its `group`. It now also pauses while that `group` element carries `data-marquee-paused`, and carries on from the same place when the attribute is removed. No component, no JavaScript and no visible control come with it; hover, focus and reduced motion are unchanged. **Foundations → Motion → Marquee track** shows it.

### Consumer actions

- None. To show a post's type over its photo, copy **Components/Badge → Pattern — icon only over a photo with tooltip**.
- If you pasted **Components/Badge → Pattern — icon only over a photo with tooltip**, re-copy it: the rank is `textSize="sm"` (12px sans), not `mono`.
- An `aria-hidden` wrapper around an **Avatar** whose name is written beside it can become `decorative` on the Avatar.
- Code that matched `[data-end-icon=""]` on a Button matches `[data-end-icon]` or `[data-end-icon="square"]` instead.
- If an app added its own margin to line a band's `end` control up with the inset content, remove it.
- None. Apps that keep a fallback row at the top with their own filter can drop it and pass `pinned: true` on that option instead (re-copy **Pattern — pinned option** if you used a hand-made version).
- None. A test or style that read the menu's fill, edge, corners or shadow from the `listbox` / `menu` element reads them from its `[data-dropdown-panel]` ancestor now.
None. To pause a marquee from the app (a dialog open over it, the app's own Pause), set `data-marquee-paused` on the element with the `group` class around the track and remove it to resume.

## 0.9.6

**Card: a header band shows the title only; the range and any description go in the info tooltip.**

- **Card** `variant="band"`: the band shows the title only. The range ("Nov 22 to Dec 21", "Last 28 days") and any description go in `info`, the tooltip on the (i) after the title. A legend or short figure goes in `aside`, and controls go in `end`. A second line under the title (a range or a subtitle) makes bands uneven, most of all side by side in a **Card.Group** row. The docs, **Best practices**, and the **Card.Header** `meta` and `aside` prop docs say so.
- **Card.Header** `meta` stays, but is documented as not for band cards.
- **Pattern — header band chart card**: the range moved from `meta` into `info` ("Nov 22 to Dec 21. Reach is each day's count, added up. …"). Re-copy it.
- **Pattern — header band table card**: the "12 posts · ranked by reach" `aside` line and the range moved into `info`; `TopPostsCard` takes a `range`. Re-copy it.
- **Pattern — band cards in a row**: the range moved from `meta` into `info`, and the example titles are shorter. Re-copy it.

**Stat: a `divided` row mounts in a test DOM without layout.**

- **Stat** (`Stat.Group` `variant="divided"` with an info `action`): the label measuring added in 0.9.5 now checks for each API it uses (`NodeFilter`, `Range.getClientRects`, `matchMedia`, `ResizeObserver`, `requestAnimationFrame`, `CSS.escape`). When one is missing, as in jsdom without polyfills, the label keeps its default layout (the info button in the cell's top-end corner) and nothing throws. Browsers are unchanged.

**Tooltip: a tighter line height for the label.**

- **Tooltip**: the label now uses the caption size (12px) on a 16px line (`type-caption`, `--text-caption-leading` 1.3333), down from a 20px line (1.6667). A label that wraps to two or three lines, such as an info tooltip that explains a metric, reads as one note instead of spaced lines. A one-line tooltip is 24px tall, down from 28px; the 8px side and 4px top and bottom padding and the arrow are unchanged. Every **Tooltip** gets it, including **Card** band info tooltips, **Button** `disabledReason`, and **IconButton** labels.
- **Components/Tooltip → Reference — three-line label** shows a label that wraps to three lines.

### Consumer actions

- Re-copy **Components/Card/Card → Pattern — header band chart card**, **Pattern — header band table card** and **Pattern — band cards in a row** (`TopPostsCard` now needs `range`).
- In a band card, move any range or subtitle from `meta`, or a text `aside`, into `info`.
- None. Unit tests that polyfilled `CSS.escape` or `Range.getClientRects` only to mount **Stat.Tab** can drop those polyfills.

## 0.9.5

**Stat: a label breaks only between words.**

- A label in a `divided` **Stat.Group** cell no longer breaks inside a word. Before, "Engagement" split into "Engagemen" / "t" in a two-across row of tabs with info buttons at a 305px layout.
- The label is never narrower than its longest word. Below `sm` (640px) the gap between the label and the info button closes from 8px to 4px, which fixes the 305px case on its own.
- When the longest word still doesn't fit beside the button, the button follows the label's last word on the same line. It moves to the next line, under that word, only when the word and the button can't share a line inside the cell. The label always comes first, figures stay aligned across the row, and the button keeps its 44px touch target.

### Consumer actions

- None.

## 0.9.4

**Dialog: scroll rules at `border-emphasized`.**

- The hairline above **Dialog.Footer** now uses `border-emphasized` (#d9d9d9 light, #404040 dark), not `border` (6% black). It still shows only while content sits below the fold.
- The hairline under the header now shows only while body content has scrolled under it, also at `border-emphasized`. Before, it was a `border` hairline that was always on and hard to see.
- With no scroll there are no rules. Rows inside the body keep `border`.

**Select: `side` and `fieldWidth`.**

- `side` (`"bottom"` default, `"top"`) sets which side of the trigger the list opens on. `top` opens it above, so a select in a form's last row doesn't cover a dialog's Save; it flips below when it doesn't fit above and there is more room below. The default is unchanged. A `native` select ignores it.
- `fieldWidth` takes a CSS length for the trigger's whole width, the same as **Input** `fieldWidth`, so a select lines up with the fields beside it (136px, not the 143px `width="10ch"` gives). It is a least width, not a cap: when the longest option is wider the select grows to fit it, so the chosen value is never cut. It wins over `width` and is never wider than its container.
- New **Components/Select → Pattern — menu above a footer, lined up with fields**.

### Consumer actions

- None.

## 0.9.3

**Input `muted` takes the WMDS fill token.**

- **Input** `muted`: the background is now the fill token (`bg-neutral`, #efefef on white in light, the 10% white step in dark) in place of the page colour (`bg-muted-surface`, #f8f8f8), so a switched-off field reads as filled on a white card. The `border-control` edge stays (3:1 on the surface around it), and the muted value is 9.1:1 on the fill in light and 5.3:1 in dark.

### Consumer actions

- None.

## 0.9.2

**Meter: an 8px `lg` goal bar and a `pulsing` fill.**

- **Meter** `size="lg"` (new): an 8px fully rounded bar with a solid fill and no knob — a goal that stands on its own ("97 of 100 followers"). `xs`, `sm` and `md` are unchanged.
- **Meter** `pulsing` (new, default `false`): a gentle 2s pulse on the fill only. A layer over the fill breathes toward the text colour and back, so the fill only gains contrast on its track (light 7.05:1 at rest, 8.74:1 at the peak; dark 3.99:1 → 5.78:1). The track and the value text are unchanged. Still under `prefers-reduced-motion: reduce`. Shown on the `primary` tone.
- **Meter** dark fill (every size, `primary` tone): lifted from `--color-primary` (#5a6d85, 2.45:1 on the track over the page, 2.11:1 over a card) 25% toward white in oklch (#8190a2): 3.99:1 over the page, 3.44:1 over a card. The track is unchanged, so the empty part still reads as empty. New token `--color-meter-fill` (the primary in light and the kit themes, the lift in `[data-theme="dark"]`; follows a `--color-primary` override); `--meter-fill` still wins. Light is unchanged.
- **Pattern — goal bar** (new, Components/Meter): `FollowerGoal`, a label, the written figure and an `lg` pulsing meter.

### Consumer actions

- None.

## 0.9.1

**Card: the header band table card fits Post, Posted and Reach down to 320; a band header with no end control keeps no slot.**

- **Pattern — header band table card** (Show code changed): below `md` the post title wraps to three lines at most (was two, with an ellipsis), so every title shows in full. The Posted and Reach cells' sides scale with the viewport from 12px at 384px to 8px at 320, and the `scroll-fade-x` fade from 40px to 20px; no new breakpoint. At 320 on a 16px page margin, Post, Posted and Reach end before the fade.
- **Card.Header** in a band card: an `end` of `false`, `true` or `""` (for example `end={canEdit && <Button … />}`) is treated as no `end`, and an `end` whose content renders nothing is hidden, so the header keeps no slot or gap for it at any width.

**Card.Group: band cards in a row share one header-band height.**

- **Card.Group** (new part of **Card**): a grid of cards (`columns`: one number or `{ base, md, lg, xl }`, default one column on phones, two from `md`, three from `lg`). Each `variant="band"` card in it puts its **Card.Header** band and its **Card.Inset** on two shared row tracks (CSS subgrid). In a visual row every band takes the tallest band's height, so the bands' tops and bottoms line up and the insets start on one line. The band's content sits at its top, so titles share their first line, and each inset takes the tallest inset's height. A stacked phone column keeps each band at its own height. It's CSS only, with no measuring, so the server render is already aligned.
- New exports: `cardGroupDefaultColumns`, types `CardGroupColumns` and `CardGroupProps`.
- New **Pattern — band cards in a row**. Cards outside a **Card.Group** don't change.

**Dialog footer stays equal on phones; tooltips draw above dialogs and sheets; Dialog `initialFocus`; SelectableCard `markSize`; AlertDialog without a body; Dialog.Footer `notice`; Input `muted`, `statusIcon` and `fieldWidth`.**

- **Dialog.Footer**: below 640px Cancel and the primary keep equal widths while the primary is disabled with a `disabledReason` (they came out 191 / 159px instead of 175 each: the primary's tooltip wrapper has no padding, and a flex share never shrinks a padded button below its padding). The phone row is now equal grid columns, so every state matches.
- **Tooltip**, **Popover**, **HoverCard**: opened inside an open **Dialog**, **AlertDialog**, **Sheet** (including a **Popover** `phone="sheet"`), **Panel** or **IntakeModal**, they portal into that overlay instead of `document.body`, so they draw above it (they were at z-50 under the overlay's z-100 and never showed on phones) and stay inside its focus trap. `container` still overrides it.
- **Tooltip** `arrow`: the arrow now sits on the edge facing the trigger, behind the popup, pointing at the trigger. It used to sit at the popup's top-left and paint over the label (a letter went missing).
- **Dialog.Content** `initialFocus` (new): `first-field` (default, unchanged), `dialog` (the title, or the panel when there is no title, takes focus at `tabIndex={-1}` with no ring — a long form opens at the top with no phone keyboard, and Tab starts from there), or a CSS selector. New type `DialogInitialFocus`.
- **SelectableCard.Group** `markSize` (new): `md` (default, unchanged) or `lg` — the unpicked circle, the tick and the number at 28px, with a 16px tick and a 14px numeral, on cards and flush tiles. New `selectableCardMarkSizes` and type `SelectableCardMarkSize`.
- **AlertDialog**: with no `description` and no children there is no body wrapper, so the buttons sit 24px under the title instead of 48px (the **Dialog** `unsaved` "Discard changes?" guard).
- **Dialog.Footer** `notice` (new): a full-width row under the footer's hairline and 12px above the buttons — a **Notice** that a save failed, next to the action it is about.
- **Input** `muted` (new): a switched-off field that still takes typing — the muted fill (`bg-muted-surface`) and the muted value ink (`text-muted`, at least 4.5:1 on that fill in light and dark), on the plain and the affix field. It stays focusable and editable and is not `disabled`.
- **Input** `statusIcon={false}` (new): hides the trailing status icon while the edge keeps the status colour — for a field whose own message under it already shows one. Point the field at that message with `aria-describedby`. `loading` still spins.
- **Input** `fieldWidth` (new): the whole pill's width as a CSS length, with the prefix, suffix, icon and padding inside it, so fields with different affixes line up (`clamp(6.25rem, 17.15vw + 2.82rem, 8.5rem)` is 100px at 320, 112px at 390, 136px on desktop). It wins over `width`; `width` is unchanged (characters, the affix added on top). At 100px a md field with "$" and "/mo" leaves about 31px for the value, two or three digits.

### Consumer actions

- Re-copy **Components/Card/Card → Pattern — header band table card** if you pasted it.
- None. To align the bands in a row, wrap the band cards in `<Card.Group>` in place of the app's own grid, and set `columns` if the row isn't one, two and three across.
- None. Remove any `container` or z-index workaround you added to show a Tooltip inside a sheet or dialog. For a long form that should open without a phone keyboard, set `initialFocus="dialog"` on **Dialog.Content**. Move a failed-save **Notice** from the end of the body into `Dialog.Footer notice`. For a row of rate fields with different affixes, replace hand-set widths with `fieldWidth`.

## 0.9.0

**Button: a disabled Button shows its Tooltip reason to mouse and touch. Switch: the off track has a 3:1 edge.**

- **Button** and **IconButton** `disabled` (`aria-disabled`) no longer set `pointer-events: none`.
  - Hover now reaches a **Tooltip** trigger around them.
  - Presses are still ignored in the click handler: no submit, no navigation, no `onClick`.
  - Hover and press styles are off while disabled, and the 70% dim and the not-allowed cursor stay.
- **Tooltip** `openOnTap` (new): a tap on the trigger opens it, and a tap anywhere else closes it. Use it for the reason a disabled control can't be used, since touch screens have no hover. Hover, focus and Escape work as before.
- **Dialog.Footer** `primary.disabledReason` uses it, so the reason opens on hover, a tap and focus.
- **Switch**: the off track's edge is `--color-border-control`, at least 3:1 against the page in light and dark (WCAG 1.4.11). It used to be the `--color-border` hairline, about 1.1:1.

**Badge: `wrap` for long labels.**

- **Badge** `wrap` (new, off by default): a long label wraps onto more lines instead of being clipped (a place name in a narrow tile). A label that fits stays one line at the usual 16 / 20 / 24px height. Once it wraps, the corners cap at 14px, lines break at spaces and after commas, a word longer than the line breaks anywhere, and a leading icon lines up with the first line. The height follows the content, so the parent anchors it (pinned to the bottom, it grows upward). Label and icon badges only, with `mono` and `render`; not `status`, `avatar`, `count` or `iconOnly`. Badges without `wrap` are unchanged.
- New **Components/Badge → Pattern — long label that wraps** (`LocationTile`) and **Reference — wrap at 320 and 390, light and dark**.

**Card: a band header's title and range wrap and never truncate.**

- **Card.Header** in a `variant="band"` card: the `title` and `meta` wrap at every width instead of cutting off with an ellipsis below `lg`. The heading no longer carries a native `title` tooltip (it was only there to show cut-off text).
- Below 40rem of header width `end` stays on the title line while the title keeps at least 8rem beside it; otherwise it moves to its own line under the title, still at the end. From 40rem the title column takes at most 60% of the band (50% from 64rem), so the range wraps beside a long title.
- The info button, `end` and (from 40rem) the range line up with the title's first line when the title wraps.
- The same wrapping applies to `title` and `meta` on a plain (non-band) **Card.Header**.
- Headers whose title fits on one line look exactly as before, except at about 320px wide, where `end` now wraps under the title instead of the title being cut off.

**Card: a header band card (`variant="band"`, `Card.Inset`); Table: a muted header row and `inset`.**

- **Card** `variant="band"` (opt-in): the muted fill on an emphasized hairline with 14px corners and no shadow. **Card.Header** in it is a 52px band: `title` (the heading, `titleAs` default `h3`), `info` (a string becomes a muted Info **IconButton** `xs` with a **Tooltip**, named "About {title}" or `infoLabel`), `meta` (the range, caption style), `aside` (supplemental data — a **Chart.Legend**, or a caption line such as "12 posts · ranked by reach") and `end` (controls, such as a **SegmentedControl** `sm` Chart / Table switch). No collapse control. The band reads its own width: below 40rem the range moves under the title and the aside takes its own line; from 64rem everything is one line.
- New **Card.Inset**: the surface panel 6px inside a band card's sides and bottom, 10px corners on the same hairline. `padding` `md` (default, 20px sides and top, 16px bottom, for a chart) or `none` (a table). New exports `cardInsetPaddings`, `CardInsetPadding`, `CardInsetProps`, `cardHeaderTitleElements`, `CardHeaderTitleElement`.
- **Card.Header** `title`, `titleAs`, `info`, `infoLabel`, `meta` and `aside` also work in other cards, in the existing header row. A header without them renders as before. `title` on **Card.Header** is now the heading text, not the HTML `title` attribute.
- New tokens `--radius-card-band` (the card body radius, 14px) and `--radius-card-inset` (`--radius-surface` less 6px, 10px); both follow a kit's surface radius. No new colours: the band is `--color-muted-surface`, the inset `--color-surface`, the edges `--color-border-emphasized`, in every theme.
- **TableHeader** `tone`: `default` (unchanged) or `muted` — the header row on the muted fill, 40px tall, labels in the caption style and secondary ink. **Table** `inset`: the first and last columns 20px from the panel's edges. New exports `tableHeaderTones`, `TableHeaderTone`, `TableHeaderProps`.
- Every existing variant, header, body and table draws as before.
- Storybook: **Components/Card/Card → Pattern — header band chart card** ("Pins mark posts" joins the legend while the chart has pins), **Pattern — header band table card**, **Reference — header band anatomy**, **… at 390**, **… chart without pins**, **… with stat tiles**; **Components/Table → Reference — muted header row**.

**Dialog: one header, body and footer frame for every dialog (#225).**

- **Dialog.Body** (new) holds the content. It scrolls between a pinned header and footer, with 16px padding on phones and 24px from 640px.
  - `description` is now the body's first paragraph (14px, muted, at every width), no longer a caption under the title.
  - On open, the first text field takes focus. The focus ring shows only when a key opened the dialog; after a mouse it shows once focus moves on (Tab).
- **Dialog.Footer** (new) takes `primary`, `cancel`, `start` and `children`. Its buttons are **Button** `sm` (36px) from 640px. Below 640px they fill the row at 44px.
  - A disabled `primary` with a `disabledReason` is `aria-disabled`, stays focusable and shows the reason in a **Tooltip**.
  - `status: "loading"` reads "Saving…".
  - The footer's hairline (`border`) shows only while content sits below the fold.
- The header is the title (17px semibold) and the close. The close is an **IconButton** `md` (44px) named "Close", which used to be "Close dialog". A hairline (`border`) runs under the header.
- **`phone`** (new) is `card` (a 16px margin) or `full` (the whole screen, safe-area insets).
  - The default is `card` for `sm` / `md` and `full` for `lg` / `xl` / `full`. `lg` used to stay a card on phones.
  - The phone switch is now 640px for every size, including `full`. It used to be 768px.
- **Dialog** `unsaved` (new) makes Escape, the close and Cancel ask "Discard changes?" first, and turns off scrim dismiss. Its words are in `labels`.
- **AlertDialog**: the title is 17px semibold. Cancel is **Button** `secondary` (it was `ghost`). Below 640px the two buttons share the row, and `placement="sheet-on-mobile"` switches at 640px (it was 768px). The buttons stay 44px.
- Deprecated (they still render and warn once in development):
  - `footer` is wrapped in **Dialog.Footer**;
  - `fullOnMobile` maps to `phone="full"`;
  - `headerStart`, `headerEnd` and `headerLayout` are ignored.
- **Guides/Resource detail**: the title moves into the dialog header. The position and previous / next move into the footer on the left, with Visit on the right.

**Input: prefix and suffix. Switch: a 44px tap area on touch screens.**

- **Input** `prefix` / `suffix` (new) draw short text inside the pill around the value: a sign or a unit ("$", "/day", "%").
  - The text is in the field's size and always muted: at rest, with a value, and while focused.
  - It is never part of `value`; `onChange` gets the typed text only.
  - A press on the prefix or suffix focuses the field. Keyboard focus rings the whole pill, in the status colour.
  - `prefixLabel` / `suffixLabel` set what screen readers hear after the value ("dollars", "per day"). The field's name stays its label.
  - `width` counts the affix.
  - Not with `icon` or `inline`. Over 6 characters warns in development.
  - A field without either is unchanged.
- **Switch**: on a touch screen (`pointer: coarse`) every size takes taps in a 44 × 44px area centred on the track. The track and the row keep their size, so an `sm` row stays 28px tall. Nothing changes with a mouse.

### Consumer actions

- A Button wrapped in a `span` only so its **Tooltip** gets hover can drop the wrapper: `<Tooltip.Trigger render={<Button disabled>…</Button>} />`.
- Add `openOnTap` to that **Tooltip** so touch users see the reason.
- None. Add `wrap` to a Badge whose label can outgrow its box, and anchor it in its parent.
- None. To adopt the band card, paste **Pattern — header band chart card** or **Pattern — header band table card**.
- Move `footer={…}` to a `<Dialog.Footer cancel primary={{ label, onClick }} />` child.
- Wrap dialog content in `<Dialog.Body>`.
- Replace `fullOnMobile` with `phone="full"`.
- Remove `headerLayout="bar"`, `headerStart` and `headerEnd`. Put previous / next in `Dialog.Footer` `start`, and Save in `primary`.
- Set `phone="card"` on an `lg` dialog that should stay a card on phones.
- Tests that find the close by the name "Close dialog" now use "Close".
- Re-copy **Components/Dialog → Pattern — dialog**, **Pattern — form dialog**, **Pattern — links outside the panel**, **Pattern — wide picker** and **Pattern — full screen on phones**; **Guides/Resource detail → Pattern — resource detail**; **Guides/Overlay flows → Pattern — notification preferences**.
- None. To show a unit, copy **Components/Input → Pattern — rate with a unit**.

## 0.8.5

**Dialog: `size="xl"`, a 1040px panel for a wide picker.**

- **Dialog.Content** `size="xl"` (new): a 65rem (1040px) panel between `lg` (42rem) and `full`, for a wide picker or editor. Below `md` it fills the window the way `fullOnMobile` does (square corners, header and footer pinned and clear of the notch and the home indicator, only the body scrolls). `dialogSizes` now lists `xl`. The other sizes are unchanged.
- **Pattern — wide picker** (new, `PostPickerDialog`): a post picker (**SelectableCard** grid, up to six) in an `xl` dialog with Cancel and Done.

**MoreMenu: a text trigger for a choice shown in words ("Sorted by Reach").**

- **MoreMenu** `trigger="text"` with `label` (new): a ghost **Button** 44px tall (`size="md"`) showing the label and a chevron, with the focus ring. The visible `label` names the button; `aria-label` names the menu. The menu, keys (arrows, type-ahead, Escape back to the trigger) and focus are the kebab's. `trigger` defaults to `kebab`, so existing menus are unchanged. `moreMenuTriggers` and `MoreMenuTrigger` are exported.
- **MoreMenu** `triggerAppearance` (new, `trigger="text"` only): `pill` (default, the ghost pill with a chevron) or `link` — plain underlined words with no fill and no chevron, 44px tall, with one 2px focus ring drawn as an outline 2px out (no inner line at the corners); the same menu. `moreMenuTriggerAppearances` and `MoreMenuTriggerAppearance` are exported.
- **MoreMenu** items take `selected` (new): the current choice of a single-choice menu shows a check at the row's end. When any row sets it, every row is a `menuitemradio` with `aria-checked`. The menu keeps room for the check.
- **Pattern — sort menu with a text trigger** (new, `SortMenu`, the `link` appearance) and **Reference — text trigger appearances**.

**SelectableCard: the unpicked flush mark over a photo is one ring.**

- **SelectableCard** `appearance="flush"` grid tiles (and `responsive` from `md`): the unpicked circle is one light 2px ring with a soft dark shadow (`0 0 1px 1px` black at 55% and `0 1px 4px` at 30%). It was a light ring between two primary hairlines, one inside and one outside, which read as a double ring. It still holds 3:1 over light and dark photos: the ring on a dark photo and the shadow's edge on a light one. Picked marks and list rows are unchanged.
- **Reference — flush marks over light and dark photos** (new) shows the marks on a pale, a dark and a mid photo in the light and dark themes.
- **Pattern — featured post picker**: the description says one ring with a soft shadow. Its Show code is unchanged.

### Consumer actions

- None. For a picker drawn wider than `lg`, copy **Components/Dialog → Pattern — wide picker**.
- None. For "Sorted by …", copy **Components/MoreMenu → Pattern — sort menu with a text trigger**.

## 0.8.4

**Badge: `emphasis="surface"` for a pill over a photo.**

- **Badge** `emphasis="surface"` (new): the surface fill and ink text (the variant's ink for `info`, `success`, `warning` and `destructive`), with no edge. The text holds 4.5:1 on the fill in light and dark and carries the meaning, so the pill has no border (an edge would read as a button) — a rank on a featured post's thumbnail (`size="xs"` `mono`). `badgeEmphases` now lists `surface`. Solid, muted and outline are unchanged.
- **Pattern — rank over a photo** (new, `FeaturedRanks`).

### Consumer actions

- None. To put a rank or a tag over a picture, copy **Components/Badge → Pattern — rank over a photo**.

## 0.8.3

**Chart.Cartesian: the tooltip stays inside the screen at the bottom of the viewport.**

- **Chart.Cartesian** tooltip: near the plot's top the tooltip opens below the point; when that would run past the bottom of the viewport (a chart low on a phone), it now opens above instead, the way it already flips left at the right edge; on a bar chart it ends 8px above the selected bar's focus frame, so the frame stays whole (with no room for both, it stays 8px inside the top of the screen). Above the point, when that would run past the top of the viewport, it opens below. When neither side fits, it stays on its side and is moved back inside, 8px from the edge. Touch, mouse and keyboard tooltips all follow it; charts whose tooltips fit draw exactly as before.

**Select `appearance="soft"`: the focus ring shows on keyboard focus only.**

- The soft trigger drew its 2px inset ring whenever it had focus or its menu was open, so a tap or click showed a ring that read as a selected state. It now follows `:focus-visible`: on Tab or arrow-key focus, not on a tap or click. `outline` (the default) is unchanged.

**Stat.Group: `lead="full"` for a divided row — one lead figure across, two under it, on phones.**

- **Stat.Group** `lead`: `"full"` (opt-in) puts the first cell of a `variant="divided"` row across the whole first row below lg (the lead figure, such as Followers) and the rest two across under it. The hairlines are drawn for that layout: one under the lead, one between the two below, and the rule under the row, the same colour in light and dark. From lg the row is `columns` across, as without it. Default unchanged (two across from the first cell). Works with **Stat.Tab** cells too. `StatGroupLead` is exported.
- New **Components/Stat → Pattern — lead figure on phones** (`KitFigures`) and **Reference — lead figure at 390, light and dark**.

### Consumer actions

None.
- PitchKit's Kit figures (Pitchkit theme, phone): add `lead="full"` to the divided **Stat.Group**, or copy **Pattern — lead figure on phones**.
- None otherwise.

## 0.8.2

**Badge: `size="xs"` — a 16px pill for a tag inside a control (a tab's "Pro").**

- New `size="xs"`: a 16px pill with 6px sides and 10px text (`--font-size-xs`). With `mono` it is 10px mono caps with the 0.12em tracking. It is for text labels only; a status pill and an `avatar` badge draw at `sm`. Text contrast meets AA (4.5:1) on solid, muted and outline badges in light and dark.
- `sm` (20px, the default) and `md` (24px) are unchanged, `mono` included (12px).
- **Components/Tab**: the "Pro" `end` badge in every Tab story is now `size="xs"` `mono`. Re-copy **Pattern — tab with a plan badge** and **Pattern — page tabs as a pill** if you pasted them.
- New **Components/Badge → Reference — mono by size**: xs, sm and md, mono and plain, solid, muted and outline, light and dark.

**Chart.Cartesian: an inverse (ink) callout, mono axis ticks, bars without axes, and no tick at a previous 0.**

- **Chart.Cartesian** `calloutTone`: `"default"` (unchanged) or `"inverse"` — with `calloutContent`, the callout is an ink panel with 12px corners and a soft shadow (new token `--shadow-chart-callout`, 0 8px 20px at 18%; none in the `report` theme). Inside it `text-fg` reads as the surface colour and `text-muted` as the surface at 80%, so the content (a thumbnail, a bold caption, one line) needs no colours of its own. Contrast on the ink: caption 17.9:1 in light, 14.5:1 in dark; the 80% line 11.7:1 and 7.7:1. Without `calloutContent` the callout keeps the tooltip panel. New exports: `chartCartesianCalloutTones`, `ChartCartesianCalloutTone`.
- **Chart.Cartesian** `tickFont`: `"sans"` (unchanged) or `"mono"` — both axes' tick labels in the mono face at 11px, tabular, same muted colour. New exports: `chartCartesianTickFonts`, `ChartCartesianTickFont`.
- **Chart.Cartesian** `axes`: `"default"` (unchanged) or `"none"` — no grid and no axis labels, a 1px baseline in the border colour under the bars, and no side margins, so bars run edge to edge (a phone card). Tooltips, keyboard and pins are unchanged. New exports: `chartCartesianAxesModes`, `ChartCartesianAxes`.
- **Chart.Cartesian** reference `mark: "tick"`: a previous value of `0` now draws no tick, like a missing value (zero ticks along the baseline read as a broken dashed axis). The tooltip still shows the 0.
- Storybook: **Components/Chart → Reference — inverse callout and mono ticks**, **… on a phone**, and **Reference — bars without axes**.

**Select: `appearance="soft"`; menu panels get a clear edge.**

- **Select** `appearance`: `outline` (default, unchanged) or `soft` — a filled pill on the muted surface with no border, no shadow and no chevron, for a theme picker in a phone's bottom bar. The selected option's icon still leads the label. It is still a listbox trigger (`aria-haspopup="listbox"`, `aria-expanded`), 44px tall at `md`, and keyboard focus draws the inset focus ring (3:1 on the fill and on the surface around it, light and dark). Native mode drops the chevron too. `selectAppearances` and `SelectAppearance` are exported.
- **Dropdown** menu panels (**Select**, **Combobox**, **MoreMenu**, **Breadcrumb**'s collapsed path): the edge is now the control border (`border-border-control`, 3:1 on the surface in every theme) under the same soft shadow. Before, it was the near-white elevation edge, so a menu opened over a white card had no visible edge and card text ran into it. This came from WMDS, not a kit theme: `data-theme="pitchkit"` does not change the menu tokens.
- New **Components/Select → Pattern — soft theme picker in a bottom bar**, **Reference — soft beside outline** and **Reference — menu over a white card**.

**SelectableCard: columns per breakpoint, the pick number in list rows, a 60px list thumbnail, a top-start mark, flush rows and tiles, and `meta`; Card `dashed` for an empty slot.**

- **SelectableCard.Group** `columns`: one number or `{ base, md, lg }`, each left out taking the one below it. Default unchanged (`{ base: 2, lg: 3 }`; a `responsive` group 3 from `md`). `columns={{ md: 3, lg: 4 }}` gives a post picker four at `lg`. `selectableCardResolveColumns` is exported.
- **SelectableCard.Group** `numbered`: a list row (and a `responsive` group below `md`) now shows the pick number in its mark, as the grid does. It showed a tick before. Screen readers still hear "Pick 2".
- **SelectableCard.Group** `mediaSize`: `md` (40px list thumbnail, default) or `lg` (60px). Grid cards keep the square picture.
- **SelectableCard.Group** `markPosition`: `end` (default, unchanged) or `start` — a grid card's mark in the top-start corner, over the picture.
- **SelectableCard.Group** `appearance`: `cards` (default, unchanged) or `flush` — no card. List rows (and a `responsive` group below `md`) sit on the page with a hairline between each and under the last, and the pick shows in the mark alone. Grid tiles (and `responsive` from `md`) are the picture and the words with no fill, border or padding; a pick puts a 2px primary ring on the picture itself. Flush marks are drawn for photos: a picked one is a dark number or tick (primary fill, light numeral) with a light halo, an unpicked one an outline circle (a light ring between dark hairlines) — 3:1 over light and dark pictures in both themes.
- **SelectableCard** `meta`: a one-line caption such as "Reel · Aug 24" — above the title in a grid card or tile, after the description in a list row. Pass no-break spaces to keep the date whole. Screen readers hear it first in the description.
- **Card** `variant="dashed"`: an empty slot — a dashed `border-control` edge, no fill, no shadow, muted text ("Pick up to 2 more"). Not a control. New **Components/Card/Card → Pattern — empty slot**.
- New **Components/Card/SelectableCard → Pattern — featured post picker**: the picker beside the featured list (numbers over each picture's top-start corner in the grid, flush rows on a phone), with move and remove buttons and the dashed slot. Caption order in a tile: "Reel · Aug 24", the reach in bold, then likes and saves. In the featured list, Up on the first row and Down on the last stay in place, disabled (`aria-disabled`, still focusable) with the reason in a tooltip and the description ("Already first" / "Already last"), so the button columns line up; "type · date" never cuts the date: a narrow line breaks only after the dot ("Carousel ·" then "Aug 26"), only a type word too long for its line truncates, and under 20rem the row's buttons take their own line.

### Consumer actions

- A tab's "Pro" (or any mark in a Tab `end`): set `size="xs"` on its **Badge**, e.g. `<Badge size="xs" emphasis="outline" mono>Pro</Badge>`.
- None otherwise.
- None. The new options default to the current look. Bar charts with `mark: "tick"` lose the tick on days whose previous value is 0; nothing to change.
- PitchKit's phone theme bar: set `appearance="soft"` on its **Select**, or re-copy **Pattern — soft theme picker in a bottom bar** (`KitThemeBar`).
- Menus now draw a darker 1px edge. Nothing to change, unless an app re-styled the panel's border with `className`.
- A `numbered` SelectableCard group with `layout="list"` or `"responsive"` now shows numbers in its list rows. Nothing to change unless an app relied on the tick there.
- None otherwise. For PitchKit's featured posts, copy **Pattern — featured post picker** (`FeaturedPosts`).

## 0.8.1

**IconButton muted tone on inverse surfaces; Studio's inverse card ink.**

- **Kit themes, `studio`**: an inverse card or band (`Card tone="inverse"`, `Band tone="inverse"`) now sets studio's own light ink `#f3f0ea` on the navy surface (`--color-on-brand-surface`). It took the amber's dark ink before, so all text there, the muted pencil included, was about 1.2:1; it is now 7.5:1 for muted text.
- **IconButton** `tone="muted"`: checked on every surface it can sit on, in light, dark, soft, paper, studio, report and pitchkit: inverse card, field card, inverse band and a `data-theme="dark"` scope. The glyph is the surface's muted ink and holds at least 3:1 on each (7.5:1 or more). New **Components/Button/IconButton → Reference — muted tone on inverse surfaces**.

**Select: opens above the trigger when it doesn't fit below, and shows the chosen option's icon.**

- **Select**: the list opens above the trigger when it doesn't fit below and there is more room above — a bar fixed to the bottom of a phone screen, a field at the bottom of a dialog. It never runs past the visible viewport (it stops above an on-screen keyboard and scrolls inside). This is the placement **Combobox** has had since 0.6.1, now shared through **Dropdown**. Keyboard and focus are unchanged: focus stays on the trigger, ↓ / ↑ move, Enter picks, Escape closes.
- **Select**: the trigger shows the selected option's `start` (its icon) before the label, as in its row. Decorative (`aria-hidden`): the label names the choice. Options without `start` show the label alone.
- **Select** `size="lg"`: the shell is a fixed 48px (`h-12`, was `min-h-12`), so the whole pill takes a press; before, only a 16px band of the trigger did.
- New **Components/Select → Pattern — theme picker in a bottom bar** (`KitThemeBar`).

### Consumer actions

- None. A pencil on Paper's inverse Rates card or Studio's field Rates card can use `tone="muted"`: 8.32:1 and 9.98:1.
- A Select near the bottom of the screen opens upward on its own. Drop any workaround that rendered the chosen option's icon beside a Select.

## 0.8.0

**Chart.Cartesian: the previous period as a tick on each bar, rounded bars, and 28px post pins.**

- **Chart.Cartesian** reference series: `mark: "tick"` on `chartReferenceSeriesEntry(label, { mark: "tick" })` draws the previous period on a bar chart as a 2px tick with round ends across each bar (the bar's width plus 1px each side), in the text colour, its bottom edge at the bar's previous value. On an ink (`emphasis`) bar the tick takes the surface colour where it crosses the bar. A `pending` bar and a missing (`null`) previous value draw no tick, and a missing value is not hatched. The legend and tooltip key is the tick (12 × 2px). A chart without bars keeps the dashed line. New exports: `chartSeriesReferenceMarks`, `ChartSeriesReferenceMark`, `isChartReferenceTickSeries`, `chartReferenceIndicator`; `chartTooltipIndicators` gains `"tick"`; `chartUiTokens.referenceTick`.
- **Chart.Cartesian** `barRadius` (px) rounds each bar's top corners (`3`); the baseline end stays square. Default: square, as before. The primary colour at 50% was already possible with `barFill: "series"` and `color: "color-mix(in srgb, var(--color-primary) 50%, transparent)"`.
- **Chart.Cartesian** picture pins are 28px (was 24px): a 2px surface ring, 7px corners and a soft shadow (new token `--shadow-chart-pin`, 0 2px 6px at 18%; a hairline in the `report` theme). The plot keeps 38px free above the top value for picture pins (was 34px); dot pins keep 10px. Pictures still draw on days 28px and wider. A pin sits over a previous-period tick when the tick is above its bar.
- Storybook: **Components/Chart → Reference — previous period as ticks** (30 daily and 13 weekly bars) and **… on a phone**.

### Consumer actions

- To show the previous period as ticks on a bar chart, add `mark: "tick"` to its `chartReferenceSeriesEntry` options.
- Charts with picture pins: the plot's top value sits 4px lower to make room for the 28px pins. Nothing to change unless a layout depended on the exact plot height.

## 0.7.0

**Chart.Cartesian: post pins over bars, and a callout that keeps the standout day's tooltip open.**

Both opt-in; a chart that sets neither draws exactly as before.

- **Pins** — `pin(point)` on a bar chart returns `{ src, alt, count, type }` (or `null`) for a day you posted. On days 28px wide and more: a 24px picture in a 2px surface ring, 4px above the bar, with a count **Badge** from 2 posts. On narrower days (30 days on a phone, weekly bars): a 6px dot. A missing or failed picture shows the post type's Lucide glyph (`type`: `image` — the default, `video`, `carousel`, `text`) on a grey square. Pins are not tab stops and screen readers skip them: say the posts in `pointLabel`. Whenever `pin` is set the plot keeps the pin row free above its top value (34px for pictures, 10px for dots), so nothing moves while pins or pictures arrive. A bar's tooltip now opens above its pin. `pinMode` `"auto"` (default, as above) or `"dot"`: always the 6px dot whatever the width (weekly bars over 90 days or a year), keeping only the dot's pin row free.
- **Callout** — `calloutIndex` (an index in `data`) keeps that day's tooltip open as a callout: beside its bar on the side with more room, never over that bar, at the height that covers the fewest pins; when neither side fits, entirely above the bar and clear of every bar, shifted to stay inside the plot; when that does not fit either (the tallest bar on a narrow chart), no callout. Hovering, focusing or tapping another bar replaces it with that bar's tooltip; it comes back when the tooltip closes. `calloutMinWidth` (default 640px of chart) turns it off on narrower charts, so phones show none. `calloutContent(point)` gives the callout its own content (a thumbnail, a caption, a line) in place of the whole panel body — no date header, no series rows — placed by its measured size under the same rules; hovering or focusing any bar, the standout included, still shows the full tooltip; return `null` for no callout. Screen readers skip it: put what it says in text by the chart.
- New **Components/Chart → Pattern — daily bars with post pins**, **Reference — post pins on a phone**, **Reference — post pins on a phone, 7 days** and **Reference — callout near the edges** and **Reference — callout with its own content** and **Reference — weekly bars with dot pins**.
- New exports: `chartCartesianCalloutPlacement`, `chartCartesianPinMode` (with an optional `"auto"` / `"dot"`), `chartCartesianPinModes`, `chartCartesianPinPictureMinSlot`, `chartCartesianPinReserve` and `chartCartesianPinTypes`; types `ChartCartesianPin`, `ChartCartesianPinMode`, `ChartCartesianPinModeOption`, `ChartCartesianPinType`, `ChartCartesianCalloutPlacement`, `ChartCartesianCalloutSide` and `ChartCartesianRect`.

### Consumer actions

- None. For pins and a callout on daily bars, copy **Pattern — daily bars with post pins**.

## 0.6.9

**Chart.CalendarHeatmap: the day label on an opaque surface.**

- **Chart.CalendarHeatmap**: the day label now sits on the solid popover surface, with the chart tooltip's border and shadow, so the month labels it covers no longer show through. The other chart tooltips stay translucent.

**IconButton: `tone="muted"` for an always-visible edit pencil.**

- **IconButton** `tone` (`default` / `muted`, new, ghost role only). `muted` draws the glyph in the secondary text colour (`--color-text-secondary`, the grey of a card's sub text) at rest. Hover and press use the usual ghost fills and turn the glyph to the ink. Focus, the pressed toggle state and disabled are unchanged. Existing IconButtons are unchanged.
- The muted glyph holds at least 3:1 against the page, a card and an inverse card in light, dark, soft, paper and report, and against the page and a card in studio.
- New **Components/Button/IconButton → Pattern — muted edit pencil** and **Reference — muted tone on surfaces**.
- New type `IconButtonTone`.

**Kit themes: `pitchkit`, the default PitchKit kit.**

- **`[data-theme="pitchkit"]`** (new kit theme, light only): the WMDS light page `#f8f8f8` and white surfaces, ink `#171717` and muted `#6a6a6a` (lighter than light's `#404040`), the fill `#ebebeb`, white cards on a 1px `#e5e5e5` hairline with no shadow and a 20px corner (`--radius-surface`), the slate primary `#39485c` with `#fafafa` on it, also as `--color-brand` and `--color-chart-categorical-1` (bars, meters and chart marks), and display steps in Geist Serif at regular weight, as Paper. Set on `<html>` or on a wrapper; like the other kit themes it re-derives its mixed roles (hovers, the brand tint, the field, the skeleton) on that wrapper and owns its palette, so the page-colour knobs set on `:root` don't reach inside it.
- **Foundations → Themes**: **Reference — Pitchkit kit page** and **Reference — Pitchkit beside Paper**, a sample kit at 1440 and 390.

### Consumer actions

- None. For an edit pencil that is always on screen, set `tone="muted"` on a ghost `IconButton`.
- None. To use it, set `data-theme="pitchkit"` on the kit's page wrapper.

## 0.6.8

**Chart.CalendarHeatmap: a year of daily activity as a grid of days.**

- **Chart.CalendarHeatmap** (new, also exported as `ChartCalendarHeatmap`): a column per week and a square per day, months labelled over the columns, five levels in the `tone` colour with a legend. Props: `days` (`{ date, value }[]`), `start`, `end`, `phoneStart` (a shorter range below `md`), `aria-label`, `dayLabel(day)`, `levelLabels`, `thresholds` (default `[1, 2, 3, 4]`), `weekLabel`, `weekTotalLabel`, `selectedWeek`, `onWeekSelect(week)`, `weekStartsOn` (`0` / `1`), `locale`, `tone`, `table` (`hidden` / `visible`), `labels`, `empty`, `className`.
- One tab stop: arrows move a day or a week, Home / End go to the ends of the row (with Ctrl, of the range), Page Up / Page Down move four weeks. A day label follows mouse hover and keyboard focus. It sits over that day's column, centred on it and held inside the card: in the band above the month labels, just over the month labels when that band would touch a title, or under the grid when the viewport has no room above. It never covers the squares. On touch there is no label: a tap picks the week, and the line under the grid says which. In dark themes the top level is lifted toward the text colour so the five levels stay apart. A click, a tap, Enter or Space picks the week; the picked week has a ring and `aria-selected`. A table of week totals follows the grid for screen readers.
- Helpers: `buildCalendarHeatmap`, `calendarHeatmapLevel`, `chartCalendarHeatmapDefaultThresholds`, and the `ChartCalendarHeatmap*` types.
- **Components/Chart → Pattern — posting activity** (new).

**InlineEdit: text that edits in place and keeps its own type.**

- **InlineEdit** (new atom): `value`, `onSave(next)` and `label`. At rest it is the text, in the type of the element around it (it sets no size, face or colour). Hovering changes nothing; keyboard focus shows a well and the focus ring. `hoverHint` (off by default) adds the well and a text cursor on hover, with no change to the box. The well and the field reach 8px past the text on every side, so the text doesn't move when it opens. On a touch screen each block is at least a 44px tap target. A press or Enter opens a borderless field in the same type with the focus ring. Enter, leaving the field or Done on a phone keyboard saves; Escape puts the text back; focus returns to the text after Enter or Escape.
- `multiline` wraps and grows line by line; Enter still saves and Shift+Enter starts a new line.
- `maxLength` is the limit: the counter ("84 of 160") shows from 80% of it; past it the field takes the error edge and tone, says "13 characters too long. Shorten it to save." as live text, and doesn't save until it fits. An optional `target` under `maxLength` adds a warning step past which the text still saves; without it there is no warning step.
- `onSave` may return a promise: the field is busy until it settles. A rejection keeps the field open with what was typed and says "Couldn't save. Try again." under it as live text (or the app's `message`). `onStateChange` (`idle`, `editing`, `saving`, `error`) and `onSaved` drive a "Saving…" / "Saved" line. `placeholder` for an empty value; `labels` for every word.
- New **Components/InlineEdit → Pattern — kit text edited in place**.

**Stat: `loadingLines={0}` for a loading cell whose tile has no line under the figure.**

- **Stat.Group**, **Stat** and **Stat.Tab** `loadingLines` (`divided` rows) now accept `0`, alone or per width (`{ base: 0, lg: 1 }`). A loading cell with `0` holds the label and the figure only, no line under it. Use it on a tile whose loaded form has no `context` or `detail`, so a two-by-two row of such tiles loads at the loaded row's height. Below lg, a row of tiles without lines was one line taller while loading.
- The default is unchanged: one line. `1` and `2` are unchanged too, and every existing loading row draws as before. A cell given `context` while loading (Refresh) still lays out that text and ignores `loadingLines`.
- New **Components/Stat → Reference — loading tiles with no line**.

### Consumer actions

- None. To edit page text in place, copy **Pattern — kit text edited in place**.
- None. If a tile has no line under its figure, pass `loadingLines={0}` on it while loading.

## 0.6.7

**Chart.Cartesian: bars in a series colour, a maximum bar width, and tooltip formatters — for one bar per post.**

All opt-in; a chart that sets none of them draws exactly as before.

- **Bar colour** — `barFill: "series"` on a bar series entry (`chartBarSeriesEntry(label, { barFill: "series", color })`) draws its bars in `color`, the way a line takes it; the legend and tooltip keys follow. Default `"bar"`: the bar grey. `barTone` `emphasis` stays the ink and `pending` outlines in the series colour. New `chartSeriesBarFills` and type `ChartSeriesBarFill`.
- **Bar width** — `barMaxWidth` (px) on **Chart.Cartesian** caps each bar, centred on its slot, so one or two points don't draw as bars hundreds of px wide. `barGap` (px) fixes the gap between bars in place of the default (15% of the slot, 1–8px). A bar is never under 1px.
- **Tooltip header** — `tooltipLabel(point)` replaces the date header (a post's own date when the x position is only a slot). It also opens each bar's default accessible name.
- **Tooltip values** — `valueFormat(value)` on any series entry sets its tooltip text ("6.1%") and the value in each bar's default name. It is also used by `chartTooltipItemsFromConfig`. New `chartFormatSeriesValue(entry, value)`.
- **Tooltip lines** — `tooltipLines(point)` adds muted caption lines: a string, a list of strings (one line each) or a small element, under the series rows; or `{ start, end }` for lines above the rows (a post's type, its caption) and under them ("1.2x typical"). Text lines join each bar's default name; an element does not, so say it in `pointLabel`. **ChartTooltipContent** takes the same blocks as `start` / `end`.
- **Reference line across the plot** — `extendToEdges: true` on a reference entry (`chartReferenceSeriesEntry(label, { extendToEdges: true })`) runs the dashed line from the plot's left edge to its right, level with its first and last values. A single point draws a full-width line.
- **Bar charts' last x label** — the last label is end-anchored only when it is the last point, at the plot's end. In a row padded with empty slots, the last listed label now stays centred on its bar. When the last label is the last point (every bar chart until now), it is unchanged.
- Keyboard, touch and Escape behaviour are unchanged.
- New **Components/Chart → Pattern — bars per post**, **Pattern — rate per post** and **Reference — bar max width** (1, 2, 12 and 120 bars).
- New helper exports: `chartCartesianBarGap` and `chartCartesianBarWidth` (with `{ maxWidth, gap }`), `chartCartesianReferencePoints`, `chartCartesianSplitTooltipLines` and `chartCartesianTooltipLineTexts`. New types `ChartCartesianTooltipLines` and `ChartCartesianTooltipLinesResult`.

**QrCode: a QR code drawn from a module matrix, dark on white in every theme.**

- **QrCode** (new atom): pass the matrix your QR encoder returns (`modules`, `boolean[][]`, `true` for dark) and a `label` naming what it opens. It draws one SVG: black modules on a white field with a quiet zone (`quietZone`, default 4 modules), so it scans on a dark page and inside any kit theme. `size` is the drawn box in CSS pixels (default 160) or `"fill"` for the container's width. WMDS does not encode QR codes; the app does.
- **`qrCodeSvgMarkup(modules, { size, quietZone, title })`** returns the same drawing as standalone SVG text, to draw on a canvas for a PNG "Save" or "Share image". `qrCodePath` and `qrCodeModuleCount` are exported too.
- New **Components/QrCode → Pattern — share QR with save** and **Pattern — full-screen code**.

**SelectableCard: pictures, pick numbers, a limit with its reason, and a phone list.**

- **SelectableCard** `media`: a picture for the option (an `<img>` or **Media**) — square at the top of a grid card, a 40px thumbnail in a list row.
- **SelectableCard.Group** `numbered`: a picked grid card shows its place in `values` (1, 2, 3…) in the corner instead of the tick. Screen readers hear "Pick 2" after the card's name (`labels.order` for other words). `values` is the pick order; a new pick goes to the end, and removing one renumbers the rest.
- **SelectableCard.Group** `max` and `limitReason`: once `max` cards are picked, the others are dimmed and can't be picked, but stay in the tab order (`aria-disabled`). `limitReason` ("6 of 6. Remove one to pick another.") shows over the cards, is announced politely, and is read as each unavailable card's description.
- **SelectableCard** `disabled` and `disabledReason`: one option that can't be picked, with its reason shown and read.
- **SelectableCard.Group** `layout`: `grid` (default, unchanged), `list` (one row per option with a tick at its end, for a phone) and `responsive` (list below `md`, grid from `md`).
- Fix: a picked card now shows its brand edge. Before, the unpicked card's transparent border outranked `border-brand`, so picked and unpicked cards looked the same apart from the tick.
- `title` and `description` take any node. A text-only grid card otherwise looks as before.
- New **Components/Card/SelectableCard → Pattern — post picker with a limit**.

**Switch: `aria-disabled` shows a switch as unavailable while it stays focusable.**

- **Switch**: a caller's `aria-disabled` (`true` or `"true"`) now reaches the input. Before, the Switch's own `aria-disabled` (set only while `loading`) replaced it, so it never reached the DOM. The switch stays in the tab order, so keyboard and screen reader users can reach it and hear why it is off. A click, Space or Enter doesn't change it, as with `readOnly`, and `onChange` is not called. It looks the same as `disabled` (dimmed track and label, not-allowed cursor). There is no spinner and no `aria-busy`. While it has keyboard focus its track is not dimmed, so the focus ring keeps its contrast; the label stays dimmed. Say why in `description` or your own `aria-describedby`; the Switch adds its description and message ids to yours. `disabled` and `loading` work as before. A switch without `aria-disabled`, or with `aria-disabled={false}`, is unchanged.
- New **Components/Switch → Pattern — unavailable** shows an enabled switch, a `disabled` one and an `aria-disabled` one with its reason.

### Consumer actions

- None. For one bar per post, copy **Pattern — bars per post** or **Pattern — rate per post**.
- None. To show a QR code, encode the link in the app and pass the matrix to **QrCode**; copy **Pattern — share QR with save**.
- None. Existing groups are unchanged. For a numbered picture picker with a limit, copy **Pattern — post picker with a limit**.
- None. To show a switch as unavailable but still reachable, pass `aria-disabled` and a `description` instead of `disabled`. Copy **Pattern — unavailable**.

## 0.6.6

**Stat.Group: `variant="divided"` puts the metric row flush across the top of a Card, with tabs in any column; Stat: `contextTone` and `size="xl"`; Card: `--card-inset` and `--card-media-gap` knobs.**

- **Card** `--card-inset` (new knob, layout cards, default 16px, unchanged): set on the root, it is the side inset of **Card.Header**, **Card.Footer**, a **Card.Body** occupant on `cardLayoutBodyOccupantInsetXClasses` (the inset less the 2px body gutter) and **Card.Media**'s text inset, which a `divided` **Stat.Group** reads — so the metric tiles, the title and the chart share one inset.
- **Card** `--card-media-gap` (new knob, layout cards, default 12px, unchanged): the space under a **Card.Media** that has a part after it — between a `divided` metric row and the title row.
- **Stat.Group** `variant` (new): `grid` (default, unchanged: separate tiles with a gap) or `divided`. A `divided` row has no gap, pads each cell to the card inset (16px in a layout **Card**, from `--card-media-inset`), draws a hairline between columns and between rows (two across below lg) and a rule under the row. Set it as the first **Card.Media** of a layout **Card** with a **Card.Header**: the card's rounded corners clip it.
- In a `divided` row, a **Stat.Tab** keeps the column of its place among the children, so a plain **Stat** can sit between two tabs (Reach, Typical reach, Followers, Engagement). The tablist still holds only the tabs; Left / Right / Home / End move between them in visual order.
- In a `divided` row, the selected tab's 3px ink bar covers the rule under its cell, the full cell width. Unselected tabs show no bar at rest; hover and focus show the muted bar and the ghost fill. Plain tiles look the same as tabs but take no hover fill, keep the default cursor, show no bar and are not Tab stops.
- In a `divided` row, every cell's `action` (an info **IconButton** `size="sm"`: a 16px glyph, 44px on touch) sits in the cell's top-end corner inside its padding and follows `--stat-divided-inset`. It is its own Tab stop, outside a tab's name; for a plain tile it is the only one. After the tablist, the info buttons take focus in the cells' visual order. Its touch area stays inside its cell and the card.
- In a `divided` row, Down and Up move between the tabs too (next and previous, as Right and Left), for the two-by-two row below lg.
- **Stat** and **Stat.Tab** `size="xl"` (new): the display face at 28px on phones up to 36px from 1280px on a 1.1 line at regular weight (400; Geist Serif ships that weight only), with the `lg` label (14px). It is set tight for a card's header: 4px between label, figure and the line under it, and that line (12px) on the 16px caption line. Existing sizes are unchanged.
- In a `divided` row, the keyboard focus ring is inset on a layer above the bar, and in the row's top corners it follows the card's corner radius (`--stat-group-corner`, default the card shell's), so the card never clips it.
- In a `divided` row, a loading cell (plain **Stat** or **Stat.Tab**) takes its line boxes from the loaded text's own styles: the label row holds the label (laid out unseen, so a label that wraps to two lines keeps them), the figure line is the figure's line box at its size and display face, and the line under it is the 12px caption line. Each bar sits in its line, inset like the text, so the loading row is the loaded row's height at every width and with any display face, and Refresh does not move the page.
- In a `divided` row, pass `context` while `loading` when the app still has it (Refresh): it is laid out unseen (`aria-hidden`, invisible so find-in-page skips it, not selectable) and a bar is drawn in each of its line boxes, so the loading row wraps exactly as the loaded one at any width.
- `--stat-divided-inset-block` (new knob): the top and bottom padding of a `divided` cell, default `--stat-divided-inset`. For the launch artboard's cells: `xl:[--card-inset:1.5rem]` on the **Card** and `xl:[--stat-divided-inset-block:1.25rem]` on the group. Keep the 16px default below lg: at 24px a 144px phone cell can wrap a figure such as 18,412.
- **Stat.Group** `loadingLines` (new, `divided` only, default `1`, for a first load with no text known): the lines under the figure each loading cell holds — `1`, `2`, or per width (`{ base: 2, lg: 1 }`: two below lg, one from lg). **Stat** and **Stat.Tab** `loadingLines` (new) set it for one cell; cells in a visual row share the tallest height, so the one tile whose line wraps is enough. Set it to the lines the loaded line takes at that width.
- In a `divided` row, a loading tab draws no bar, selected or hovered; the rule under the row stays. The tab keeps `aria-selected` and `aria-busy`.
- In a `divided` row, a long label breaks inside a word with a hyphen where the browser has a hyphenation dictionary (Safari: "Engage-ment"; Chrome without one breaks it anywhere) rather than running under the info button at 320px.
- `--stat-divided-inset` (new knob): the cell inset of a `divided` row, default `--card-media-inset` (16px in a layout **Card**). Set it on **Stat.Group**, for example `className="lg:[--stat-divided-inset:1.5rem]"`; the hairlines, the bar, the focus ring and the loading lines follow the cell.
- **Stat** and **Stat.Tab** `contextTone` (new, default `neutral`): the ink of the `context` line — `neutral` (the muted caption, as before), `success` or `destructive`, the names of **Badge** `variant`. Set it by what the change means, not by its direction (a fall can be `neutral`). Both inks keep at least 4.5:1 on the card surface and under the hover fill, in light and dark. Colour is never the only signal: keep the sign in the text ("+38%", "−0.4 pts"); names and descriptions are unchanged.
- Leave each tile's `variant` out in a `divided` row; the group draws the cells.
- Without `variant`, every existing row looks and behaves as before.
- New **Pattern — metric tabs in a card**.

### Consumer actions

- PitchKit: on Insights, move the metric row into the chart card as its first **Card.Media**, pass `variant="divided"` to **Stat.Group**, drop each tile's `variant`, and put the tiles in the order you want (tabs may sit between plain tiles). Drop the row's own border, padding and loading overlay. Put `role="tabpanel"` on the **Card.Body** that holds the chart. Use `size="xl"` for the figures and pass each info button as the tile's `action`. Set `contextTone="success"` on the rises (+38% vs previous, +9%, +612); a fall or no change, such as the engagement change, stays `neutral` (PitchKit never colours a fall red, so it doesn't use `destructive`). For the target's 24px inset on desktop, add `className="xl:[--card-inset:1.5rem] xl:[--card-media-gap:1.5rem]"` to the **Card** (the tiles, the title and the chart then share the 24px inset, with 24px between the metric row and the title) and `className="xl:[--stat-divided-inset-block:1.25rem]"` to **Stat.Group**; drop any `--stat-divided-inset` you set. Keep the 16px default below lg. On Refresh keep passing each tile's last `context` while `loading`, so the loading row wraps as the loaded one; on a first load with no text, `loadingLines={{ base: 2, lg: 1 }}` on a tile (or **Stat.Group**) holds a second line below 1024px. Drop any fixed height or min-height you set on the loading row. Copy **Pattern — metric tabs in a card**. Other apps need no action.

## 0.6.5

**Chart.Cartesian: bar series, with an ink bar, pending bars, blank days and keyboard access.**

- **Chart.Cartesian** draws a bar per point for a series with `variant: "bar"` (new **`chartBarSeriesEntry(label, { missingLabel })`**, `isChartBarSeries`). Bars share the x scale, axes, grid, legend and tooltip with the other series. The x scale pads half a slot at each end so every bar has a whole slot; daily and weekly points both work.
- **`barTone(point, key)`** (new prop): `"default"` (the bar grey, `--color-border-control`), `"emphasis"` (ink, `--color-text-primary` — the best day) or `"pending"` (a dashed outline over a light wash — a day or week still coming in; `chartBarPendingDashArray`). `chartCartesianBarTones` and the `ChartCartesianBarTone` type are exported.
- A missing (`null`) bar value draws nothing: blank, never zero, and no hatch. `noData.ranges` still hatches a real outage, over whole slots.
- A **reference** series (`chartReferenceSeriesEntry`) draws over the bars, on a casing in the surface colour so its dashes read where they cross a bar.
- **Keyboard and screen readers (bar charts only):** the plot is a `group` named by `aria-label`, with one tab stop. Left and Right move between days, Home and End go to the ends, the tooltip follows focus (it never takes focus) and Escape closes it with focus kept on the day. **`pointLabel(point)`** (new prop) names each bar ("Aug 24, 6,400 reached, 2 posts"); without it the name is the date and the tooltip rows.
- Bar charts' default x ticks are the points' own dates, 64px apart at least, with the latest day always labelled.
- The legend and tooltip key a bar series with a square (`chartTooltipIndicators` gains `"square"`).
- Fix (every Cartesian chart): the tooltip's portal wrapper is zero-width, so a tooltip on the last point no longer widens the page on a phone.
- Line and area charts are unchanged: still one `role="img"`, no tab stop, same ticks and drawing order.

**SegmentedControl: the keyboard focus ring shows on the selected segment.**

- **SegmentedControl**: the focus ring was drawn under the selected segment's raised thumb, so the segment that takes focus (the selected one) showed no ring in either theme. The ring is now a layer above the thumb and the label. It looks the same as before: a 2px inset ring in the focus-ring colour, shown on keyboard focus only, not on a pointer press. Unselected segments, the thumb and the label are unchanged.

**Stat.Group: `aligned` lays out a row without tabs the way a row with tabs is.**

- **Stat.Group** `aligned` (new, default `false`): in a row of plain **Stat** tiles (no **Stat.Tab**), label rows share the tallest one's height per visual row so the values line up, labels stop at two lines with an ellipsis (the whole label stays in the tile's text), and an `action` overhangs into the tile's padding instead of taking room from the label, so a label gets the same width as in a row with tabs. A group with tabs is always laid out this way; `aligned` changes nothing there.
- Without `aligned`, a row without tabs is laid out as before.
- New **Pattern — aligned row without tabs**.

**Stat.Tab: the loading skeleton keeps a loaded tab's height.**

- **Stat.Tab** while `loading`: the skeleton is three lines (label, value, and the line under the value), each in the line box its text takes once loaded. A loading tab is now as tall as a loaded tab with a label, a value and one line under it (110px at `sm` instead of 74px), so a chart under the row no longer moves down when the numbers arrive. Plain **Stat** tiles load as before.

**Tab: the keyboard focus ring shows on the selected pill tab.**

- **Tab** `variant="pill"`: the focus ring was drawn under the selected tab's raised thumb, so the tab that takes focus (the selected one) showed no ring in either theme. The ring is now a layer above the thumb and the label. It looks the same as before: a 2px inset ring in the focus-ring colour, shown on keyboard focus only, not on a pointer press. Unselected pill tabs, More and the underline variant look the same as before.

**Table: `TableHead` `align` now aligns the header.**

- **TableHead**: `align="end"` and `align="center"` had no effect. The header cell always carried `text-start`, and in the built CSS that rule came after `text-end` and `text-center`, so the label stayed at the start while its column's cells moved. Now the header carries only the alignment `align` sets (default `start`), so an `end` header lines up with its figures and a `center` header is centred over its cells. **TableCell** was already correct and is unchanged. A header with no `align`, or with `align="start"`, looks the same as before.

### Consumer actions

- Charts: none; to draw bars, paste **Components/Chart → Pattern — daily bars**.
- PitchKit: on the insights metric row, pass `aligned` to **Stat.Group** when it renders without **Stat.Tab** (an account with no tabs to show), so the row matches the tab layout. Nothing else changes; other apps need no action.
- Remove any override you added to right-align or centre a header (for example `className="!text-end"` on a **TableHead** `align="end"`). `align` does it now.

## 0.6.4

**Chart.Cartesian: a missing label per point, touch, a `curve` option, and a tooltip that reads like the axis.**

- **Chart.Cartesian** `missingLabel` (on a series config entry) also takes a function of the point and the series key: return the text for that day ("Not reported yet" after the last reported day, "No data" on a real gap), or `null` / `undefined` for no row. The string form works as before. A day where nothing is plotted now opens the tooltip with those rows (it used to show nothing); a day with no row at all still shows nothing. New: `chartResolveMissingLabel`, types `ChartSeriesMissingLabel`, `ChartSeriesMissingLabelPoint`.
- **Touch:** a tap on the plot opens the tooltip at the nearest point and keeps it after the finger lifts; a sideways drag moves it; a vertical swipe still scrolls the page (the chart's `svg` gets `touch-action: pan-y pinch-zoom` while it has a tooltip, so pinch zoom keeps working); a tap outside, a scroll, or the browser taking the gesture closes it. Mouse hover is unchanged. Inside a horizontal scroller (a **Carousel**), a sideways swipe that starts on a chart now moves its tooltip instead of the row.
- New `curve` prop: `"monotone"` (default, unchanged look) or `"linear"` (straight segments — small whole-number counts). Chart-level: lines, areas and reference lines. New: `chartCartesianCurves`, type `ChartCartesianCurve`.
- **Default look change — every Cartesian tooltip:** values are set in the sans face with tabular figures (was mono), so "1,589" no longer shows a wide mono comma beside the sans axis labels. The reference series' dashed key is now one crisp SVG dash in both the legend and the tooltip; on a phone the tooltip's copy used to blur into a heavier smear than the legend's. Same size, colour and placement otherwise.
- New Show code: **Components/Chart → Pattern — daily counts with missing days**. New reference: **Reference — curve**.

**HoverCard: a preview beside a link or a table cell.**

- **HoverCard** (new, organism): **HoverCard**, **HoverCard.Trigger** and **HoverCard.Content**, on Base UI's PreviewCard (already a dependency). The content sits on **Popover**'s surface, radius and shadow, with `side` / `align` / `sideOffset` as on **Popover** and `size` `sm` (18rem, default) / `md` / `lg`.
- Opens after 300ms on mouse hover and on keyboard focus, 150ms while another card is open or just closed; at once on a mouse click or Enter / Space (`openOnClick`, default on). Stays open while the pointer is over the card, so its link can be pressed. Escape closes it (focus goes back to the trigger when it was in the card), as do leaving, a press outside, and focus leaving both.
- Non-modal: Tab from the trigger enters the open card, Shift+Tab from its first stop goes back, Tab past its last stop moves on and closes it. The trigger has `aria-expanded` and `aria-controls`; the card is a `dialog` named by `aria-label`.
- Never opens from a tap: on a touch screen the trigger's own `onClick` runs, so an app opens a **Sheet** with the same content there. Reduced motion: no fade or scale.

**Stat: tiles that are tabs (`Stat.Tab`).**

- **Stat.Tab** (new, on **Stat**): a metric tile that selects the panel under the row. It takes the **Stat** props plus `tabValue`, `panelId` (`aria-controls`) and `id`. In a **Stat.Group** with `value` and `onValueChange`, every **Stat.Tab** joins one `tablist`, named by the group's `aria-label` and placed first in the row (on phones, the first row); plain **Stat** tiles in the same row stay outside it and are not focusable except through their own `action`.
- The tab's name is its label, value, trend and context ("Daily reach, 61.4K, +38% vs previous"); `detail` is its description. Left / Right move among the tabs only, skipping plain tiles and disabled tabs, Home / End go to the ends; selection follows focus.
- Every tab has a 2px bar inside the tile's bottom edge, which takes no room, so two-line context and detail don't move it: `border-control` at rest (3.36:1 on the light surface, 4.5:1 on the dark one, so an unselected tab reads as pickable), the muted ink with the ghost hover fill on hover and focus, the ink when selected. Plain tiles have none. Focus ring outside the tile.
- In a row with tabs, labels stop at two lines with an ellipsis (the whole label stays in the tab's name), every label in a visual row takes the tallest one's height so the values line up, and info buttons overhang into the tile's padding so a label gives up only 24px (the glyph and an 8px gap). Rows without tabs are unchanged.
- A button can't sit inside a tab, so a tab's `action` (the info **IconButton** `size="sm"`, 44px on touch) renders after the tablist as its own Tab stop, placed over the tile's top-end corner where a plain tile's action sits; the tab's label row keeps that corner free.
- **Stat.Group** without **Stat.Tab** children renders as before.

### Consumer actions

- None. To label missing days by reason, pass a function as `missingLabel` (**Pattern — daily counts with missing days**); for small counts add `curve="linear"`. Check any chart inside a horizontal scroller on a phone.
- None. For a table's Top post preview, paste **Components/HoverCard → Pattern — top post preview**.
- **PitchKit:** move the info tooltip (Engagement rate formula) from `end` to `action` on its **Stat** tiles. On a **Stat.Tab**, `end` sits inside the tab, so a button there is invalid; `action` renders outside the tab, in the tile's top-end corner, and plain tiles in the same row put their `action` in the same place. A plain **Stat** outside a row with tabs keeps working with the button in `end`.
- Keep `context` short and put a date range on its own line in `detail`: at 390px a long context line wraps mid-date.
- To switch a chart from the figures above it, paste **Components/Stat → Pattern — metric tabs**.

## 0.6.3

**Chart: a reference series — a dashed comparison line such as the previous period.**

- **Chart.Cartesian**: a series config entry takes `variant: "reference"` — a dashed line in the subtler text colour (`--color-text-placeholder`, a step under `text-muted`; the entry's `color` is ignored), no area fill, drawn under every other series. `chartReferenceSeriesEntry(label, { dateKey, missingLabel })` builds one. Charts that don't set it draw as before.
- **Chart.Legend** and the Cartesian tooltip show a reference series with the dashed line it draws, not a dot, so it reads without colour.
- New on any series entry: `dateKey` (a `Date` field on each point — the tooltip shows that series' own date beside its value, such as the previous period's day at the same x) and `missingLabel` (tooltip text in place of a `null` value, such as "Not reported yet"; without it the row drops, as before).
- The Cartesian tooltip is capped at the plot width and kept inside the chart; when a row's date doesn't fit beside its label it drops to its own line. Tooltips that already fit are unchanged.
- A `null` point breaks that series' line, as before; one series may stop early while the reference runs the full width.
- New exports: `chartReferenceSeriesEntry`, `chartReferenceDashArray`, `chartSeriesDisplayColor`, `chartSeriesVariants`, `isChartReferenceSeries`, `ChartSeriesVariant`, and the Cartesian helpers `chartCartesianDrawOrder`, `chartCartesianTooltipOrder`, `chartCartesianTooltipItems`, `chartCartesianSeriesDate`. `ChartTooltipItem` gains optional `indicator`, `detail` and `missing`.
- New Show code: **Components/Chart → Pattern — compare to previous period**.

### Consumer actions

- None. To compare with the previous period, copy **Pattern — compare to previous period**: add the previous values and their dates to each point and a `chartReferenceSeriesEntry` to the config.

## 0.6.2

**Combobox: Enter during a search keeps the text, and a clear tap area that stays off the text.**

- **Combobox**: Enter while `loading` picks nothing and now keeps the typed text — before, it put the last pick back or emptied the field ("york" became ""). It also no longer picks a row chosen with ↓ / ↑ while the search runs; press Enter once the results arrive.
- **Combobox**: the `clearable` control's touch tap area (`pointer: coarse`) is 44 × 44px at every `size` (it was 40px at `sm` and 48px at `lg`) and stops where the text ends, so a tap on the end of the text no longer clears the field. The circle and the field's layout are unchanged; at `size="sm"` the area passes the 32px field by 6px above and below and 8px at its end.
- The row Enter picks is the filled (active) row — after typing, when results arrive, and when they change; now covered by an interaction test.

### Consumer actions

- None.

## 0.6.1

**Combobox: no stale pick during a server search, a busy list, a list that opens upward, one active row under the pointer, and `pickExactMatchOnBlur`.**

- **Combobox** with server results (`filter={false}`): a keystroke now leaves no row active (no `aria-activedescendant`) until the new results arrive or ↓ / ↑ choose one, so Enter no longer picks a row from the text before ("spring" + ↓ + "x" used to pick "Springfield"). The previous results stay on screen while the search runs. ↓ / ↑ during a search choose a row on purpose; it stays chosen if the new results still hold it. When the results arrive with no row chosen, the first row is active again, as before. A local filter is unchanged.
- While `loading`, the listbox (or the line that stands in for it) carries `aria-busy="true"`.
- The list opens above the field when it doesn't fit below and there is more room above (the last field of a dialog, or a phone keyboard taking the space below); below stays the default. It is held against the field and never runs past the visible viewport.
- Dropdown menus: the menu hook takes "no active row" (-1): Enter does nothing, and ↓ / ↑ go to the first or last row.
- **Combobox, Select, MoreMenu, Breadcrumb's folded path, and Tab's and SiteNav's More menus** (every menu built on the shared menu hook): moving the pointer over a row makes it the one active row (`aria-activedescendant` follows; in a menu whose rows take the focus, the focus follows), and only the active row is filled — rows no longer draw a second fill under the pointer, which read as two picks. Only real pointer movement counts: a list that scrolls under a still pointer (↓ / ↑ bringing the active row into view) keeps the keyboard's row, in WebKit too, and touch never activates a row. A **Dropdown.Item** used on its own, without an `active` prop, keeps its hover fill. The active row has `data-active`.

- **Combobox** `pickExactMatchOnBlur` (default `true`, the behaviour so far): leaving the field with typed text that equals exactly one option's label picks that option. `false` turns that off: leaving always puts the last pick back (or empties the field when there was none) and only Enter or a click picks. Use `false` with server results (`filter={false}`), where "exactly one in the list" depends on which rows the search returned, so a pick on leaving is a guess the person never saw. With `allowCustom` it has no effect. **Pattern — city search** now passes `pickExactMatchOnBlur={false}`.

### Consumer actions

- None required: every change keeps its default. Apps that pasted **Pattern — city search** can re-copy it, or add `pickExactMatchOnBlur={false}` to their city field, so leaving the field never picks a city the person didn't choose.

## 0.6.0

**AlertDialog: 44px Cancel and confirm buttons.**

- **AlertDialog** `buttonSize` (`"md"` default, or `"sm"`): Cancel and confirm are now **Button** `size="md"`, 44px tall — the touch-target minimum (ADR-0003). They were `sm` (36px), under 44px on every screen. `buttonSize="sm"` keeps the 36px buttons for a dense desktop-only tool. `alertDialogButtonSizes` and `AlertDialogButtonSize` are exported.

**AlertDialog: a bottom sheet on phones.**

- **AlertDialog** `placement` (`"center"` default, or `"sheet-on-mobile"`): below `md` (768px) the confirm sits on the bottom edge — full width, square at the bottom, its footer clear of the home indicator, at most 85% of the window — and from `md` it is the centred panel. Focus, Escape and scrim rules don't change. `alertDialogPlacements` and `AlertDialogPlacement` are exported. Copy **Components/Dialog → Pattern — alert dialog (sheet on phones)**.

**AppShell: `insetBelowLg` — the page edge to edge on phones.**

- **AppShell** takes `insetBelowLg` (default `true`). With `false`, below `lg` (1024px) the page loses its 8px margin, its radius and its shadow, so the page and a `railStrip` meet both edges of the screen. From `lg` the inset card is the same as before. It works with or without a rail or a sidebar; the phone **Sheet** menu and the aside **Panel** behave as before.
- New **Components/AppShell → State — edge to edge below lg**.

**AppShell: a wide content rail, and no title bar when there's no title.**

- **AppShell** takes `rail`: a content rail beside the page from `lg` — an `aside` named `labels.rail` (default "Overview"), `railWidth` wide (default `27.5rem`, never more than half the shell), full height and sticky, scrolling on its own when taller. `railSurface` `body` (default) / `muted`; `railSide` `start` (default — the skip link jumps past it) / `end`.
- Below `lg`, `railBelowLg` picks what it becomes: `strip` (default) shows `railStrip` above the page, in the page's own scroller so a **StickyHeader** in it sticks; `sheet` opens the rail in a **Sheet** (`railOpen` / `defaultRailOpen` / `onRailOpenChange`, or `useAppShell().railOpen` / `setRailOpen`); `hidden` shows neither.
- `height`: `fill` (default — the parent's height, as before) or `viewport` (`100dvh`, a shell that is the whole page). Set the shell's height with it, not with a height class in `className` (the root's own class would win, the document would scroll, and a strip would never stick).
- `title` is now optional. Without it the shell renders no title bar; the page holds its own `h1`.
- New **Components/AppShell → Pattern — kit rail** (rail, collapsing strip, a **Tab** with a Pro **Badge**, and a share **Popover**). The full contract is in **docs/component-contracts.md → AppShell — content rail**.

**Button: a status button says nothing when it mounts.**

- **Button** (`status`): the button is no longer a live region (`aria-live="polite"` on the button read its idle label — "Sign in" — whenever it mounted or swapped in). A visually hidden `role="status"` beside the button now carries the announcement: empty while `idle`, the `loading`, `success` and `error` labels as they arrive. The button's name, focus and look are unchanged. **CopyField** announces "Copied" the same way.

**Carousel: opt-in Previous and Next buttons.**

- **Carousel** `controls` (default off): two **IconButton**s, "Previous" and "Next" (outline, 44px targets, Lucide chevrons that turn round in a right-to-left row), at the end of a row under the items; the scrubber and the counter sit beside them in that row. Each press moves one item (no glide under reduced motion). Previous is `aria-disabled` on the first item and Next on the last, and focus stays on the button. They hide, keeping their space, while every item fits; with `loop` they never stop. `labels.previous` / `labels.next` word them. Without `controls` nothing changes. Copy **Components/Carousel → Pattern — slides with controls**.

**Carousel: Previous and Next work in a Dialog that scales in.**

- **Carousel** measured its items in screen pixels, so a row first measured while a parent was scaled (a **Dialog** panel scales in from 0.96) kept snap points a few percent short. On the second item, Previous stepped to that short point and scroll snapping pulled the row back, so it never reached the first item and the counter stayed on "2 of 3". The row now measures in layout pixels: snap points, the controls' `aria-disabled`, the counter, `onIndexChange`, `loop`, a mouse drag and the follow cursor stay right inside any scaled parent.

**CodeInput: a one-time code field.**

- **CodeInput** (new molecule): the code from a sign-in email or text message. One real `<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*">` sits over 4–8 drawn cells (`length`, default 6), so phone keyboards show digits, iOS and Android offer the code from the message, and paste, password managers and screen readers see one text field. `groups` (`[3, 3]`) splits the cells with a decorative divider. Non-digits are stripped ("123 456", "123-456"); `maxLength` (up to 8) keeps a longer paste whole while the cells show the first `length`. `onChange(value)` on every edit, `onComplete(value)` on the edit that leaves a new complete code. Focus selects the code so retyping replaces it; Backspace and the arrow keys work as in any field. `status="error"` + `message` draws the error edge and ground, sets `aria-invalid` and links the message (`role="alert"`) with `aria-describedby`. `readOnly` is the verifying state (digits muted, focus kept); `disabled` dims it. `size` `md` (48×56 cells), `lg` (58×64) or `auto` (default: `md` on phones, `lg` from `md` (768px)). Labelled by **Field**. Paste **Components/CodeInput → Pattern — sign-in code**.
- Theme: a `code-caret` utility (blinking caret, steady under reduced motion) in `motion.css`.

**CodeInput: usable before and without JavaScript.**

- **CodeInput:** the cells can only draw digits once React runs, so before this a form without JavaScript (or a page not hydrated yet) took typing into an invisible input. Now the server HTML carries the real input as a **plain field** in the cells' box — the page's surface, the control border, 26px digits, a caret and a focus ring; the error edge and ground with `status="error"`; muted digits when `readOnly`. With scripting off it is always the plain field and posts like any text input (`name` inside a `form`). Before hydration, an untouched empty field shows the empty cells, as after hydration, so nothing changes on hydrate; focus or a value turns it into the plain field. On hydration the cells take over in the same box with no layout shift, keeping digits typed or autofilled before then (stripped, with one `onChange` / `onComplete`) and focus. See **Components/CodeInput → Without JavaScript** and **Reference — before hydration**.
- **Theme:** a new partial, `codeInput.css` (the `code-input-row` utility), imported by `theme.css` and built into `styles.css`.

**Combobox: server search, list lines, a clear control and rows with a description.**

- **Combobox** searches on the app's server: `filter={false}` shows `options` as given while the app fetches in `onInputChange`; `loading` puts a spinner in the field and, once a search takes 300ms with nothing to show, "Searching…" (`loadingText`) in the list; results already shown stay until new ones arrive.
- New list lines: `errorText` (a failed search; the field keeps the text), `emptyDescription` (a second line under `emptyText`), `emptyQueryText` with `minQueryLength` (before enough is typed; without it the list stays closed). `totalResults` with `moreText` and `resultsText` word "Showing 5 of 41" and its announcement when the server sends a first page.
- `options[].description`: a muted second line ("Texas, United States"), or at the row's end with `descriptionPlacement="end"` ("Springfield · Illinois", kept on the picked row). The option is named "Springfield, Illinois".
- `clearable` (+ `clearLabel`): a clear **IconButton** at the end of the field while it has text — empties the field and the value, keeps focus in the field, 44px tap area on touch screens, out of the tab order (Escape twice clears from the keyboard).
- `valueLabel`: the field's text for a saved `value` that isn't in `options`; a pick from the list is remembered when the results change.
- `disabledReason`: while `disabled`, the placeholder and the field's description ("Choose a country first").
- Typed text that equals one option's label picks it on leaving; text that names several (two "Austin"s) no longer picks the first — the last pick comes back.
- The list never runs below the visible viewport: on a phone it ends above the on-screen keyboard and scrolls inside. Every dropdown menu now follows the visual viewport as the keyboard opens and closes.
- **Input** `endAction`: a trailing control inside the shell, after the status icon (the Combobox clear). Not with `endBadge`.

**ConnectionList: services an account can connect.**

- **ConnectionList** (new molecule): a soft bordered `ul` (surface radius, hairline, page ground) with one **ConnectionList.Item** per service — an icon tile (48px, 40px on phones; surface fill, hairline, 12px corner, decorative), the `name` (16px semibold), a `description` under it (under the whole row on phones) and an action at the end. `status` `idle` / `pending` / `connected` / `error`. With no `action` the item draws a **Button**: Connect (primary, named "Connect {name}", `onConnect`) → Connecting… (`status="loading"`, focus kept) → a "Connected" **Badge** and Disconnect (outline, `onDisconnect`). `status="error"` with `error`: the error replaces the note in the error colour with `role="alert"`, the box's hairline turns to the error colour, and the action is described by it. `action` takes your own control, or a function that receives `aria-describedby` (a form's submit **Button**). Words in `labels`. On phones the action wraps under the name when the two don't fit on one line. Paste **Components/ConnectionList → Pattern — connect an account**.

**CopyField: every copy is announced, and the button keeps its name.**

- **CopyField:** "Copied" is announced politely from the button's status once per copy — a second copy while "Copied" still shows is announced again and restarts the 2s hold (before, it was silent and the hold ran from the first copy). The button's accessible name stays `copyLabel` ("Copy key") while its label shows "Copied" (before, it changed to "Copied"). A refused copy, or a page without the Clipboard API (plain http), never shows "Copied": the value is selected, `execCommand('copy')` is tried, and the hint ("Press Cmd/Ctrl+C to copy.") is shown and announced, again on each attempt.
- **Button:** `statusKey` — change it to announce the same `status` again from the polite status beside the button.
- New **Components/CopyField → Reference — what is announced**.

**Dialog.Outside: 44px link and button targets.**

- **Dialog.Outside:** each direct child — a **TextLink** or a button — is now a 44px-tall hit area at every width (`inline-flex`, `min-h-11`, centred), with the type size unchanged (12px caption). They were 20px tall. The pill takes its height from those targets, so it lost its own vertical padding; it is 44px tall instead of 36px.

**Dialog.Outside: links outside the panel, inside the dialog.**

- **Dialog.Outside** (new): a child of **Dialog** beside **Dialog.Content** for links that belong to the page — Privacy, Support, Delete your data — under a dialog that can't be closed. It renders in the dialog's portal after the panel, so it is inside the dialog (`aria-modal`) and its focus trap (Tab: the panel, then these, then back), but outside the panel's box: a pill pinned 20px over the bottom of the window (or its safe area), centred on the scrim. The pill's ground is the page's text colour and its ink the page colour, so links inside (**TextLink**) and their focus ring read on the scrim in light and dark (white on the 50% scrim alone is under 4.5:1). `as="nav"` with `aria-label` for a set of links. While it shows, the overlay keeps the panel clear of it. Copy **Components/Dialog → Pattern — links outside the panel**.
- **Dialog:** the element with `role="dialog"` now fades and an inner box carries the scale and rise, so a fixed layer inside the dialog places itself against the window. Nothing changes on screen.

**Paper, Studio and Report kit themes; Dialog height cap; kit themes on a wrapper; Geist Serif; Chart.Cartesian axis options; Chip wraps at phone width; one Tailwind build.**

- **Themes** (new): `data-theme="studio"` (deep ink page, filled cards with no stroke and a 20px corner, amber actions, marks and field; a dark theme that takes every dark value it doesn't set), `data-theme="report"` (flat white page, square surfaces ruled by a hairline instead of a shadow, ink actions, one red accent on `--color-brand` and the first chart colour, Geist Mono display at regular weight), and `data-theme="paper"` (soft's warm paper, Geist Serif display at regular weight, and a dark card — `Card tone="inverse"`, `Band tone="inverse"` — in the warm ink `#2a241c` instead of the WhatMatters navy), beside `light`, `soft` and `dark`. `soft` itself is unchanged. Same token names, so every component re-skins. See **Foundations → Themes** and CONSUMING.md → Kit themes. The Storybook Theme toolbar now lists soft, paper, studio and report.
- **Kit themes on a wrapper:** `paper`, `studio` and `report` set on any element (not only `<html>`) now work out the mixed roles again from their own values. Before, a studio `Card tone="field"` under a themed wrapper painted the light slate primary, and report hovers stepped from the slate. A kit theme owns its palette: brand-kit knobs on `:root` don't reach inside it.
- **Geist Serif** ships in `dist/files` like Geist and Geist Mono (one weight, 400; `LICENSE-geist-serif.txt` beside it) and is now the default `--font-serif`.
- **Chart.Cartesian:** `yDomain` (`"zero"` default, `"data"` to fit a level that never nears 0 such as followers, or `[min, max]`), `xTickFormat` (`(date) => string`, e.g. months as "Jul"), and `xTickValues` (explicit tick dates; pass the points' dates to label every point, last included). `resolveChartCartesianYDomain` and `ChartCartesianYDomain` are exported.
- **Dialog / AlertDialog:** the height cap now resolves. It was `min(85vh, 100%)` of a box with no set height, which is no cap, so a tall dialog ran past the window and pushed its footer (Save) off screen. It is now 85% of the visible window (`dvh`), and never more than the window less the overlay's margin: the header and footer stay on screen and the body scrolls, on phones and desktop. While the body overflows it takes the keyboard focus (`tabIndex={0}`, inset focus ring) so it can be scrolled without a mouse.
- **Chip:** a long label wraps inside the pill instead of pushing its row sideways. The chip is capped at its container's width, its height is the cluster height as a minimum (one line is unchanged), and a removable chip's label wraps instead of truncating.
- **Styles:** CONSUMING.md → Wire up styles now says to pick one entry: `theme.css` after `@import "tailwindcss"` in an app with its own Tailwind, `styles.css` only in an app without. Both at once put two utilities layers on the page, and WMDS responsive classes (`md:flex`) lose to the app's base ones (`hidden`). `wmds-check` has a new error, `styles-with-tailwind`, for this.

**MoreMenu: an account menu — avatar trigger, a name and handle header, link rows.**

- **MoreMenu** `avatar` (`{ name, src? }`): the trigger is the person's **Avatar** (photo or initials) in a 40px circle, a 44px tap area on touch screens, named by `aria-label` ("Account menu"). Without it the kebab stays. `MoreMenuAvatar` is exported.
- **MoreMenu** `header` (`{ title, description? }`): the name and handle above the rows under a hairline — not a row and never focused, read as the menu's description; each line truncates, and the menu grows to 288px at most for it. `MoreMenuHeader` is exported.
- **MoreMenu** items take `href` (the row is a link), `newTab` (new tab, `rel="noopener noreferrer"`, spoken "(opens in a new tab)") and `render` (the app's router link). Choosing a link closes the menu and leaves focus to the navigation; `onAction` still runs. Copy **Components/MoreMenu → Pattern — account menu**.

**Popover: an anchored panel of any content.**

- **Popover** (new), on Base UI Popover (already a dependency through **Tooltip**): **Popover** (`open` / `defaultOpen` / `onOpenChange`), **Popover.Trigger** (`render={<Button />}` — gets `aria-haspopup="dialog"` and `aria-expanded`), **Popover.Content** (`title` names the dialog, or `aria-label`; `description`; `side` `bottom` and `align` `start` by default, flipping and shifting to stay 16px inside the viewport; `size` `sm` / `md` / `lg` — 18 / 22 / 28rem, never wider than the viewport less 32px; a close **IconButton**, `showClose`, on by default).
- Non-modal: focus moves in on open and back to the trigger on close; Escape, a press outside, and Close dismiss it.
- `phone="sheet"` presents the same trigger and content as a bottom **Sheet** below `sm` (640px) — scrim, focus trap, the same title.
- New **Components/Popover → Pattern — share popover**.

- Known axe finding in WebKit: the two pairs of focus guards Base UI puts around the popup are `role="button"` with no name on Apple's WebKit (intentional upstream, for VoiceOver), so axe reports `aria-command-name` there; Chromium passes. Keyboard paths (Tab and Shift+Tab out, Escape, focus return) work in Chromium and WebKit. SiteNav's mega menu (Base UI NavigationMenu) has the same finding.

**ResendButton: the resend line under a one-time code.**

- **ResendButton** (new molecule): counts down — "Resend code in 0:58" (Lucide Clock, muted, tabular figures) — then becomes a ghost **Button** "Resend code" (44px). `seconds` (default 60) is the wait at mount, after each resend, and when `restartKey` changes. `onResend` may return a promise: the button shows "Sending…" (`status="loading"`, focus kept) until it settles; on success the wait starts again, on failure the button stays for a retry. `pending` controls the sending state instead. `lockedUntil` (a `Date`, or `true` when the end is unknown) replaces the row with "Resend available at 4:05 PM" / "Resend available in about an hour" until that time (`formatTime` writes the time). The countdown is not a live region; "You can resend the code now." is announced once when the wait ends. When the wait restarts under a focused button, focus moves to the wait line. All words are in `labels`. Also exports `formatCountdown` and `resendButtonDefaultLabels`. Paste **Components/ResendButton → Pattern — resend code**.
- **Button** (`status`): two status buttons on one page no longer share one layout id for their glyph. They did, so one of them (a Resend code beside a Sign in, a list of copy buttons) could lose its icon.

**Sheet.Outside: links outside the panel, inside the sheet.**

- **Sheet.Outside** (new): a child of **Sheet** beside **Sheet.Content** for links that belong to the page — Privacy, Support, Delete your data — under a sheet that can't be closed. The same idea as **Dialog.Outside**. It renders in the sheet's portal after the panel, so it is inside the dialog (`aria-modal`) and its focus trap (Tab: the panel, then these, then back), but outside the panel's box: a pill on the scrim 12px above a bottom sheet, or under a side sheet's panel above the window's bottom (or its safe area). The pill's ground is the page's text colour (`--color-text-primary`) and its ink the page colour, so links inside (**TextLink**) and their focus ring read on the scrim in light and dark; each link or button in it is a 44px-tall hit area at the caption size. `as="nav"` with `aria-label` for a set of links. A press on the pill does not dismiss the sheet; the scrim around it still does. Copy **Components/Sheet → Pattern — links outside the sheet**.
- **Sheet:** the element with `role="dialog"` (and the `id` from **Sheet.Content**) is now a column that holds the sliding panel; the panel inside it slides. A side sheet's width moves to that column. Nothing changes on screen, but a test or style that reached the panel as the `role="dialog"` element should now look at its first child.

**Skeleton hydrates for a reader who prefers reduced motion.**

- **Skeleton**: the shimmer band is in the markup on the server and the client, hidden with CSS (`motion-reduce:hidden`) and not animated under reduced motion. Before, the band was left out on the client only, so a server-rendered Skeleton failed hydration for that reader (React error 418 and a client re-render in production, "Hydration failed" in development). Reduced-motion readers still see no shimmer.
- **Button** `status="loading"`: the spinning glyph keeps the same style on the server and the client and holds still under reduced motion, so it no longer logs an attribute mismatch on hydration.
- **StickyHeader**: the crossfade classes no longer depend on the reader's setting in render (the classes already stop the transition under `prefers-reduced-motion`; `MotionConfig reducedMotion="always"` still drops them), so the class list hydrates under `MotionConfig reducedMotion="user"`.

**StickyHeader: a header that collapses to a pinned row on scroll.**

- **StickyHeader** (new): `expanded` content that scrolls away and a `collapsed` row (60px, `collapsedHeight`) that stays pinned at the top. `collapseAt` (px; default and most: the expanded height less the row), `state` / `onStateChange` (a controlled `collapsed` at the top of the page shows the row alone — a view where the full header doesn't apply), `scrollContainer` (default: the nearest scrolling ancestor, else the page), `surface` (`surface` / `body`), `as` (`div` / `header` / `section` / `aside`) with `aria-label`.
- The header is one box whose height never changes (sticky with a negative top), so the content below never moves when it collapses, and an IntersectionObserver sentinel picks the state — no jump or flicker at the threshold, right inside a scaled frame. The hidden part is `inert` and `aria-hidden`. Focus on a control in the part going away moves to its twin in the other part (the same `data-sticky-key`, else the same name). The parts crossfade on the fast motion tier; under reduced motion they swap at once.
- New **Components/StickyHeader → Pattern — collapsing profile strip**.

**Tab: `end` content after the label.**

- **Tab** takes `end` — a small mark after the label (and `count`), such as a **Badge** `size="sm"` "Pro" on a tab that needs an upgrade. It shows in the tab, moves with the tab into **More**, and counts toward the overflow fit. The tab's content is its accessible name (no `aria-label`), so the visible words — a mono, uppercased "PRO" included — stay in the name (WCAG 2.5.3, label in name); a visually hidden comma before spoken `end` content reads "Pitches, Pro" ("Members 8, Pro" with a count), in the tab and in the More menu. An `end` marked `aria-hidden` adds no comma.
- New **Components/Tab → Pattern — tab with a plan badge**.

**Tab: no More when the tabs fit, 44px tap area on phones, "Pitches, Pro".**

- **Tab:** the fit compares unrounded widths from one box model (each tab was rounded up and the row read in another unit), with half a pixel of slack. Three tabs of 257.4px in a 258px row used to fold the last one into More; now all show. Inside a scaled ancestor the fit is right too. Shared with **SiteNav**'s overflow.
- **Tab:** on a touch screen (`pointer: coarse`) `sm` and `md` tabs, and More, get an invisible layer that makes the tap area 44px tall (`md`: drawn 36px, tap 44px), the way **IconButton** does. Widths and the drawn height don't change. `lg` stays 44px everywhere.
- **Tab `end`:** the comma before spoken `end` content is zero-size inline text after the label (or the count), so the name is exactly "Pitches, Pro" ("Members 8, Pro"), not "Pitches , Pro", in the tab and in More.
- The kit samples show three tabs (Today, Insights, Pitches with the Pro badge): **Components/Tab → Pattern — tab with a plan badge** and **Components/AppShell → Pattern — kit rail** — re-copy them if you pasted the four-tab version.

**Tab and SiteNav: no More for a frame after one big resize.**

- **Tab**: a resize in one step from a phone width to a desktop width (320 to 1440) no longer shows the tabs folded into More for a moment before they all come back. The row was still pinned to the tabs' total from the phone breakpoint when the first pass measured it; the pass now writes the new total first and then measures the space the tabs really have.
- **Tab**, **SiteNav**: on a window resize the new fit is committed before that frame is drawn, so a row that grows past its folded items shows them at once instead of drawing the old fit (More) for a frame first.

**Tab: a pill look. Dialog: full screen on phones and a toolbar header.**

- **Tab.Group** `variant` (`"underline"` default, or `"pill"`): the tabs sit in a rounded track (the **SegmentedControl** well) and the selected tab is a raised pill that slides to the next one; under reduced motion it moves without sliding. Still a `tablist` with arrow keys; `count`, `end`, the fit and More all work (More sits inside the track). The track is the `size` height (`lg` 44px); on a touch screen `sm` and `md` tabs get a 44px tap area. `tabVariants` and `TabVariant` are exported.
- **Tab.Group** `layout` (`"hug"` default, `"stretch"`, or `"stretch-mobile"`): `stretch` fills the container and shares it equally between the tabs (a long label keeps its width); `stretch-mobile` does that below `md` and hugs from `md`. `tabLayouts` and `TabLayout` are exported. Copy **Components/Tab → Pattern — page tabs as a pill**.
- **Tab**: under reduced motion the underline also moves without sliding.
- **Tab** fit: a group whose width comes from its content (a top bar's `auto` grid column, a shrink-wrapped flex item) now asks for the width of every tab, not only the ones showing. Before, once a narrow window folded a tab into More, growing the window back never brought it out (only More, or one tab and More, at 1440 after 320). Both variants; **SiteNav** was not affected.
- **Tab** `variant="pill"` `size="lg"` `layout="stretch-mobile"`: below `md` the tabs are drawn 44px tall (a 48px track); from `md` they stay 40px in the 44px track.
- **Dropdown.Item** (every WMDS menu: **MoreMenu**, **Select**, **Breadcrumb**, Tab and SiteNav More): rows are 44px tall on a touch screen; a mouse keeps the 36px row.
- **Dialog.Content** `fullOnMobile`: below `md` the panel fills the window — square corners, header and footer (or the last body row) clear the notch and home indicator, only the body scrolls. From `md` it is the centred panel of its `size`. Default off.
- **Dialog** and **AlertDialog**: a press on the dimmed area beside the panel now reaches the scrim. The full-width boxes that centre the panel took those presses, so only the 16px margin and the strips above and below dismissed (`dismissOnBackdrop`, or `onOpenChange(false)` on a controlled dialog). Sheet was not affected.
- **Dialog.Content** `headerLayout` (`"stack"` default, or `"bar"`): `bar` is a toolbar header — 56px below `md`, 64px from `md`, a hairline under it, `headerStart` · title · `headerEnd` on one centred line; `description` moves to the top of the body. `dialogHeaderLayouts` and `DialogHeaderLayout` are exported. Copy **Components/Dialog → Pattern — full screen on phones**.

**Toaster: the notification stack sits in a region landmark.**

- **Toaster:** the portal now renders `<section aria-label="Notifications">` around its `<ol>`, so axe's `region` rule no longer fails on every page that mounts a Toaster. `aria-label` names the section (the list itself is unnamed), and `data-position` and `className` move to the section. Nothing moves on screen.
- **Toaster:** the `status` / `alert` live role moved from the `li` onto the toast's content inside it (a list item can't take a live role: axe `aria-allowed-role`, `list`), and toasts stacked behind the newest one are `inert` as well as `aria-hidden`, so their buttons leave the tab order (axe `aria-hidden-focus`). Announcements are unchanged.

### Consumer actions

- An app that raised the buttons to 44px itself (a `min-h-11` on the dialog, as PitchKit does) can remove that.
- For the old 36px buttons, pass `buttonSize="sm"`.
- None. For an edge-to-edge phone shell, pass `insetBelowLg={false}`.
- None. Shells without `rail` render as before. A shell that is the whole page can pass `height="viewport"` instead of a parent with a fixed height; if you pasted **Pattern — kit rail** from an earlier build of this branch, replace `className="h-dvh"` (or `!h-dvh`) with `height="viewport"`.
- If the app removes `aria-live` from status buttons after render as a stand-in, delete that code.
- A test that looked for `aria-live="polite"` on a status button now finds the announcement in the `role="status"` element after it.
- None. Apps that worked around the no-JS gap from outside the component (hiding the cells and restyling the input under `@media (scripting: none)`) can remove that wrapper.
- None. To search on a server, copy **Components/Combobox → Pattern — city search**.
- None. A test that finds the copy button by the name "Copied" during the hold should find it by `copyLabel` ("Copy key").
- If the app's CSS has `@import "tailwindcss"` and the app also imports `@thewhatmatters/wmds/styles.css`: delete the `styles.css` import and add `@import "@thewhatmatters/wmds/theme.css";` on the line after `@import "tailwindcss";`. `npx wmds-check` now fails until this is done.
- If the app points `--font-display` or `--font-family-heading` at `var(--font-serif)`: it now renders Geist Serif, which has one weight; set `--font-display-weight: 400` (or point the knob at your own serif).
- To use a kit theme, set `data-theme="paper"`, `"studio"` or `"report"` on `<html>` or the page wrapper in place of light or dark.
- A WebKit axe gate: turn off only `aria-command-name` for `[data-base-ui-focus-guard][role="button"]` (no other rule, no other element). Don't hide or remove the guards — Tab out of the popover and focus return depend on them.
- None, unless an app's own tests or styles target the Sheet panel through `[role="dialog"]`: point them at its first child.
- None. To mark a tab, pass `end={<Badge size="sm" emphasis="outline" mono>Pro</Badge>}` instead of putting a Badge in the label. An icon-only `end` takes its own `aria-label`, or `aria-hidden` when it only decorates.
- None required. On a phone, `size="md"` now gives a 44px tap area with 36px tabs; `size="lg"` (44px drawn) makes each tab 8px wider, so three tabs need about 281px instead of 257px.
- None. A test that finds the stack with `getByRole("list", { name: "Notifications" })` now finds it with `getByRole("region", { name: "Notifications" })` and the list inside it.

## 0.5.0

**Dropdown: menu rows follow the surface radius knob.**

- **Dropdown** (fix): a menu row's hover, keyboard and selected highlight had a fixed 14px corner, so apps that set `--radius-surface` (square looks such as `data-look="terminal"`) still got rounded rows inside a square menu. The row now takes the menu's radius minus its 2px inset: 14px at the default 16px, as before, and 0 when the surface knob is 0. Reaches **Select**, **MoreMenu**, **Breadcrumb**'s folded menu and anything else built on **Dropdown.Menu**.

**ChatDock gate: Cancel and the way forward stay on screen when a step is taller than the conversation.**

- **ChatDock.Gate**: inside **ChatDock** the gate's footer (the pending or error line, Cancel and the primary action, and whatever sits in the footer's start slot) now stays pinned to the conversation's bottom edge while the step scrolls under it. Before, a tall step (a long checkbox list, an embedded calendar) pushed the footer below the composer, and a visitor had to guess to scroll inside the panel. The conversation keeps scroll padding equal to the footer's height, so Tab never lands on a control hidden under it. A gate used on its own, outside ChatDock, is unchanged.
- **ChatDock** (`placement="rise"`): the room kept for the composer is now measured against the component's own box instead of the viewport. When an app slides the whole dock into place with a `translate` on a wrapper, the old measure read 0 for the gap under the composer while the wrapper was still moving, and the conversation then ran under the composer by the height of that gap on phones.

New: the terminal look, `data-look="terminal"` on `<html>` (Cadre v1, Product Designer's v6.2 Mono). It sits beside `data-theme` (light / dark), so it has both schemes. It sets Geist Mono for body and headings, a 13px base, square corners everywhere (round marks too), flat surfaces with a hairline instead of shadows, a greyscale palette with colour only for states, and a pixel loader for the "working" status mark. Without the attribute nothing changes. PromptBar's corner now reads `--radius-prompt` (default 1.625rem, unchanged).

**Search: the inset action can show a send.**

- **Search**: new `actionStatus` (`idle`, `loading`, `success`, `error`) and `actionStatusLabels`. While `loading` the action shows a spinner beside your label ("Sending…"), is marked busy for screen readers, keeps the keyboard focus, and a second press or Enter doesn't send the form again. The action keeps its height in every state and holds one width for all four labels, so the field beside it doesn't move. On touch screens its tap area stays 44px or more. See **Components → Search → Pattern — newsletter signup**.

**SiteNav: desktop links answer a 44px tap on touch screens.**

- **SiteNav** (fix): on a touch screen wide enough for the desktop bar (a tablet), the 36px links and menu triggers now carry an invisible layer 4px above and below, so each answers a 44px tap. The pill, the bar and mouse use don't change. Phone widths already had 44px links.

**SkipLink: "Skip to content" for pages without AppShell.**

- **SkipLink** (new): the first Tab stop on a page, hidden until it has the focus, then pinned over the top-start corner above a fixed **SiteNav**. Pressing it moves the focus into `main` (or the region named by `target`) without writing a hash into the URL; a region that can't take the focus gets `tabindex="-1"`. `children` changes the words ("Skip to results"). See **Components → SkipLink → Pattern — page frame**.
- **AppShell:** its skip link is now this component. Shown, it is 44px tall (was 36px) and sits above toasts.

### Consumer actions

- None for the default look.
- To use the terminal look, set `data-look="terminal"` on `<html>` (with `data-theme="dark"` for dark), and remove any app-level copy of these values.
- None. If a signup built on **Search** guards against a double send in its own code, pass `actionStatus` as well, so people see that the send is under way. Pass `"idle"` at rest (not `undefined`): the button is then the same element before and during the send. Keep the labels short; the action is as wide as the longest one.
- None. If a page carries a hand-built skip link, replace it with **SkipLink** and give the page's `main` `id="main"`.

## 0.4.55

**SiteNav hydrates cleanly under reduced motion; Accordion rows can be headings**

- **SiteNav**: a compact bar on the first render (`state="compact"`) no longer causes a hydration mismatch for readers with reduced motion on. Its starting style is now the same on the server and in the browser; reduced motion still gets no slide.
- **Accordion** `headingLevel` (`2`–`6`): wraps each expandable row's button in a heading (`<h3><button aria-expanded>…</button></h3>`), so screen-reader users can move between rows by heading. Nothing changes to the eye. Off by default.

**MapLink: an address, and a link to directions.**

- **MapLink** (new): shows an `address` as text with a "Get directions" link that opens the maps site, or the maps app on a phone. `place` sets what the map is asked for (the business's name with its address, or a home town), `areas` lists the towns a business serves, `mode="search"` shows the place instead of a route, and `provider="apple"` asks Apple Maps. `actions` takes more buttons beside the link, such as "Call". There is no embedded map. `mapLinkHref()` gives the same link address for your own markup. See **Components → MapLink → Pattern — visit us**.

**Media: a picture in a frame that holds its shape.**

- **Media** (new): a picture at a set `ratio` (`4/3`, `16/9`, `1/1` and four more). The frame keeps its box before the picture loads, so the page doesn't jump. `focus` sets the crop point, by name (`top`, `bottom-left`) or as `{ x, y }` percentages of the picture. `radius` follows the surface radius knob. `caption` and `tag` (the visible source label, "Stock photo") sit under the frame. A missing or failed picture becomes a tinted box named by `alt`. `render` passes the picture through `next/image`. See **Components → Media → Pattern — photo with a source tag**.

**ScrollHorizontal: keyboard focus never lands on a control the scroll has moved off screen.**

- **ScrollHorizontal** (fix): tabbing to a link or button inside the gallery (the intro's action, a tile's `media`, the `expanded` slot) could leave focus on something out of sight, because the browser scrolled the page into the pinned range and the travel then carried the control past the window's edge. On keyboard focus the page now scrolls to where that control shows: the start of the travel for the intro, its tile centered for a tile, the full tile for `expanded`. A control already whole on screen leaves the page where it is. Pointer focus and reduced motion are unchanged.

**Steps: a numbered "How it works" list.**

- **Steps** (new): an ordered list of **Steps.Item**, each a `title` and one line, with a rule above each step and a mono number ("01") counted for you. `layout="rows"` (default) keeps the number beside the words at every width; `layout="columns"` sets the steps side by side from `md` and stacks them on a phone. `titleAs` sets the titles' element and `start` the first number. See **Components → Steps → Pattern — how it works**.

**Testimonial: one person's words on a card.**

- **Testimonial** (new): a `quote`, the person's `name` and `detail` (their role or place), on a **Card**. `rating` shows five stars, read as "Rated 4 out of 5", and `source` names where the words were published ("Google review"). A quote over 200 characters is set a step smaller; `size` fixes it for a row at one size. In a row the cards share a height and the people line up along the bottom. See **Components → Testimonial → Pattern — review card**.

### Consumer actions

- For an FAQ or any accordion that is page content, set `headingLevel` one level below the section's heading: `<Accordion headingLevel={3}>`. Leave it out in app UI (filters, task rows).
- None. If you built the address and a hand-written maps link from **Button**, switch to **MapLink**.
- None. If you hold photos in a hand-built `figure` with an aspect class, switch to **Media**.
- None. If you hand-built a numbered list from an `ol`, a mono number and a rule, switch to **Steps**.
- None. If you built testimonial cards by hand from **Card** and a `figure`, switch to **Testimonial**.

## 0.4.54

**Dark theme: the active status pill reads at AA on a card.**

- **Theme**: in the dark theme `--color-brand-tint` is 20% of the lifted navy, down from 28%. **Badge** `status="active"` (lifted navy text on that tint) measured 4.29:1 on a card surface, under the 4.5:1 that text needs; it is now 5.95:1 on the page and 5.19:1 on a card. The same tint sits behind the visitor's turns in **ChatDock** and the **Stat** icon tile, which are a shade quieter in dark and still stand off the surface. The light theme is unchanged.

**Card: `Card.Media` cuts a picture or a product screen at the card's edges.**

- **Card.Media** (new): a picture, a video or a product screen that reaches the card's edges through the card's own padding (as the first child it meets the top edge, as the last the bottom edge, sinking to it when the card is stretched in a row), cut by the card's rounded shell. Images and videos directly inside cover the box; size it with `className`. `bleed="end"` starts it at the card's text inset and lets it run off the end edge; `fade` fades its bottom into the card's fill with a mask. Works with every `padding`; with `padding="bare"`, `--card-inset` on the card sets where `bleed="end"` starts (default 1.5rem).
- New exports: `cardMediaBleeds`, `CardMediaBleed`, `CardMediaProps`.

**Card: `variant="muted"`, a quiet fill.**

- **Card** `variant="muted"` (new): the page's muted background (`bg-muted-surface`), a hairline edge and no shadow. A `surface` card set inside it, such as a product screen in a bento cell, now stands out from the cell by its fill; before, `surface` and `outlined` both drew the surface colour and a panel inside read only by its shadow. The edge keeps the card visible on a page whose background is the same colour.

**Card: `padding="bare"` for content that lays itself out.**

- **Card** `padding="bare"` (new): the layout card's surface, shape and soft shadow with no section room: no 16px above and below, no 12px gap between parts. For a bento cell's own grid or a picture that runs to the card's edges. `padding="none"` is unchanged: it keeps the room `Card.Header`, `Card.Body` and `Card.Footer` need.

**Shipped patterns pass `wmds-check`: TextLink `tone="brand"`, a 4rem type step, and a test over every pattern.**

- **TextLink**: new prop `tone`. `"default"` is unchanged. `"brand"` sets the link in the brand ink (`--color-brand`) in either variant, with the same underline and focus ring; a prose link's underline takes the brand ink on hover. For large links (24px and up): the dark theme's brand ink is 3.58:1 on the page. New exports `textLinkTones` and `TextLinkTone`.
- **Type scale**: new step `--font-size-7xl` (4rem, 64px) for large nav and footer links. Use it as `text-[length:var(--font-size-7xl)]`.
- **Components/FooterReveal → Pattern — ruled grid footer**: the nav links use `tone="brand"` and the new step, in place of `!text-brand` and `md:text-[4rem]`. They look the same, except the hover underline is now the brand ink. In the dark theme it was near-white on the footer's white surface, so it didn't show.
- **Components/TextLink → Pattern — brand nav links** (new).
- **wmds-check**: `status-without-message` no longer flags `Badge` or `Button`, whose `status` carries its own label. A sample document in **Card → Pattern — terminal frame** is marked with `wmds-check-ignore`.
- A unit test now runs `wmds-check` over every file in `docs/patterns`, so a pattern that breaks a rule fails CI. Three `raw-type` warnings in **Accordion → Pattern — FAQ reading** are listed as known; any new warning fails the test.

**Post page pattern: a `hero` slot at the article column's width.**

- **Guides/Post page → Pattern — post page** takes `hero`: the post's lead picture (one `<img>` or the app's image component, with its `width` and `height`). The pattern frames it under the "/ Article" rule, above the text, at the article column's full width — 918px at 1440 beside a 3-column panel with the base page margins, the page's width less its margins on a phone — at the picture's own shape, with rounded corners and a hairline over its edge. It keeps that width with `articleMeasure="reading"`, where a picture inside the markdown is held to 40rem. Without `hero` the page is unchanged.

**SegmentedControl: arrow keys and one tab stop, as a radio group.**

- **SegmentedControl**: the group is one tab stop (the selected segment; every segment while none is selected), and the arrow keys move to the next or previous enabled segment and select it, wrapping at the ends; left and right follow the reading direction. Home and End go to the first and last segment. It was announced as a radio group but every segment was its own tab stop and arrows did nothing.

**SegmentedControl: a 44px tap area on touch screens.**

- **SegmentedControl**: on a touch screen (`pointer: coarse`) each segment's tap area is now 44px tall at every size. Segments are 24 / 32 / 40px tall inside the 28 / 36 / 44px track, and had no larger tap layer. The track and the segments look the same: the extra room is an invisible layer centred on the segment, reaching up to 8px above and below the track (`sm`). It adds no width, so a tap never lands on the next segment. With a mouse nothing changes.

**Table: `fit` lets a small table wrap inside a narrow box.**

- **Table** `fit` (new): the table takes its box's width instead of its content's, and its cells, header cells included, wrap (figures, `align="end"`, stay on one line). A small table in a narrow box (a bento cell, a card on a 320px phone) no longer scrolls sideways inside its region. Off by default: a data table still keeps its columns at their content's width and scrolls. `rules="grid"` already fit its box and is unchanged.

### Consumer actions

- None. Where a pattern built its own visual box inside a card (a `div` with negative margins or `!py-0`), switch to `Card.Media`.
- None. Where a pattern took the room back with `!py-0 !gap-0` on a `padding="none"` card, switch to `padding="bare"` and drop the overrides.
- Apps that pasted **Pattern — ruled grid footer**: re-copy it, or replace `className="!text-brand"` on its links with `tone="brand"` and `md:text-[4rem]` with `md:text-[length:var(--font-size-7xl)]`. Nothing changes for other uses of **TextLink**.
- Re-copy **Pattern — post page** if the app has a lead picture on its posts: pass it as `hero` and take it out of the markdown (or out of the children), along with any frame, radius, or border the app drew around it. Set a responsive image's `sizes` to `(min-width: 1024px) 75vw, 100vw` beside a 3-column panel, or `66vw` beside a 4-column one.
- Apps without a lead picture: None.
- None. Tests that tab through each segment in turn now reach only the selected one; use the arrow keys to move between segments.
- None. If a control sits closer than 8px above or below a segmented control, check on a phone that taps land on the one you mean.
- None. Where a pattern took the scroll away with its own overrides, drop them and set `fit`.

## 0.4.53

**Dark theme: a light primary now shows its hover.**

- **Theme**: in dark themes `--color-primary-hover` steps 12% toward `--color-on-primary` instead of toward white. The default slate primary looks the same (its ink is near-white). A brand that sets a light primary with dark ink (a white button on a dark page) now darkens on hover; before, white mixed with white and nothing changed.

**Brand kit: a page colour.**

- **Brand kit**: four new knobs colour the page itself in the light theme: `--color-paper` (the page, `bg-body`), `--color-on-paper` (text), `--color-on-paper-muted` (secondary text and field hints) and `--color-paper-rule` (rules and hairlines). Set the paper alone and the muted text, stronger rules, quiet fills and control edges are mixed from it, so they stay warm on a cream page and keep their contrast (muted text 4.5:1, control edges 3:1). With none set, every colour is what it was. Dark, soft and **Band** tones keep their own page. See **Foundations → Brand kit → Page colour** and **CONSUMING.md → Brand kit**.
- **`npx wmds-check`**: `brand-contrast` now also fails a `--color-paper` whose ink or muted text is under 4.5:1 on it, or whose ink is under 4.5:1 on a white card.

**Post page: the article fills its column.**

- **Guides/Post page → Pattern — post page**: the article (pictures and text) now runs the width of its 8 or 9 columns. It was capped at Prose's 40rem reading measure, which left a third of the column empty at 1440 and held a post's picture to 640px. New prop `articleMeasure`: `"none"` (default) fills the column, `"reading"` keeps the 40rem cap for long text-only posts. **Prose** itself is unchanged: its default measure is still `reading`.

**PriceList: priced rows for a menu or a rate card.**

- **PriceList** (new): a list of priced rows. **PriceList.Item** takes a `name`, an optional `note` and a `price`, under one rule. Prices line up in one end-aligned column in tabular figures. From `md` the name, note and price share one line; on a phone the note drops under the name and the price stays at the row's end, so the list never scrolls sideways (a long price wraps in its own track). `layout` `inline` / `stacked`, `rule` `solid` / `dotted` / `none`, `size` `md` (rate card) / `lg` (menu). See **Components → PriceList → Pattern — menu section**.

**PromptBar and ChatDock: glass.**

- **PromptBar**: `variant="glass"` frosts the pill for a bar that floats over a picture, a video or a canvas. It is Card's glass (the same `--card-glass-tint` and `--card-glass-blur` knobs) under Card's hairline edge instead of the control border; solid where the browser has no backdrop filter, and when the visitor asks for less transparency. On glass the placeholder steps up to the text colour at 80%, so it holds AA over any backdrop at the default tints. Default stays `surface`. New exports: `promptBarVariants`, `PromptBarVariant`.
- **ChatDock**: `variant="glass"` frosts the bar and makes the open window a dense pane: the surface colour at 88% over a 24px blur, which keeps primary and secondary text at AA over any page. Knobs on the dock's wrapper: `--chat-dock-glass-fill` (the pane's colour, for example the page's black), `--chat-dock-glass-tint` and `--chat-dock-glass-blur`.

**Prose: `tone="muted"` sets body text in the secondary ink.**

- **Prose**: new prop `tone`. `"primary"` (default) is unchanged. `"muted"` sets paragraphs, lists, quotes, and table cells in `text-muted`; headings, links, strong text, inline code, code blocks, and table heads keep `text-fg`.
- **Guides/Post page → Pattern — post page**: the article uses `tone="muted"`, and the lead under the title is `text-muted` in the live example too (the copied code already had it). The title and the article's headings stay in the primary ink.

**ScrollHorizontal: the expanded content can ride on the last tile.**

- **ScrollHorizontal**: new `expandedReveal` (`fade` by default, or `grow`). With `expandLast`, `grow` makes the `expanded` content the last tile's face from the start: its box rides in the row on that tile and grows with it to the full screen, clipped to the tile's box and radius, so a film can already be playing in the small tile. Give the content `size-full`. `fade` is what it did before (clear until the tile is mostly grown, then fades in on the full screen). Reduced motion shows the content in the static section either way.

**ScrollHorizontal: the full-bleed last tile can stay pinned.**

- **ScrollHorizontal**: new `expandHold` (0 to 4 viewports, default 0). With `expandLast`, the last tile stays pinned for that many more viewports of scroll after it has filled the screen, so a reel in `expanded` has time to play before the page moves on. The track grows by 100svh per held viewport; the sideways travel and the grow keep their scroll distance. While the tile is held, `--scroll-horizontal-hold` on the `expanded` slot runs from 0 to 1, for a "keep scrolling" cue. Reduced motion ignores it. Without `expandHold` nothing changes.

**ScrollHorizontal: 16:9 tiles.**

- **ScrollHorizontal**: new `tile` prop. `"landscape"` makes every tile 16:9, for website screens and film: 720×405 from `lg`, 560×315 from `sm`, 288×162 below `sm`. The centered window, the travel, the `expandLast` grow and `media` all follow the new box. The default `"portrait"` is the 4:5 card as before. The root carries `data-tile`.

**ScrollHorizontal: tiles take media.**

- **ScrollHorizontal**: an item's new `media` (one node: a cover image, a video, a canvas) fills its tile in place of the solid color. The node takes the tile's size and 12px radius and clips its own content; a tile with media does not clip, so the node may lean or lift on hover. `label` stays the accessible name. With `expandLast`, the last tile is still the color layer that grows, and media on it is not shown. Items without `media` are unchanged.

**Search: glass, and a large size.**

- **Search**: `variant="glass"` frosts the pill over whatever sits behind it (a picture, a scene), with the hairline edge PromptBar's glass bar has and the placeholder at 80% of the text colour. It uses Card's glass knobs (`--card-glass-tint`, `--card-glass-blur`); a validation status still colours the border. Default `surface`, unchanged.
- **Search**: `size="lg"` is a 56px pill with a 40px inset action: a signup that closes a page, or a field beside a PromptBar.
- New exports: `searchVariants`, `SearchVariant`.

**SiteNav: two links to the same page keep their own labels.**

- **SiteNav.Links**: each link's id defaulted to its `href`, so a nav with two links to one page (Menu and Slices both to `/menu`) drew the later link's label twice, with no warning. Ids are now unique per item, so every link keeps its own label, its order, and its place in the More menu.
- **SiteNav.Link** `value` still sets the id; it is no longer needed to tell apart links that share an `href`.

**SiteNav: `variant="glass"` frosts the compact pill.**

- **SiteNav**: for a page whose sections are pictures, video or a canvas, `variant="glass"` gives the scrolled pill Card's glass fill (the `--card-glass-tint` and `--card-glass-blur` knobs) instead of the near-solid elevation surface, like PromptBar and ChatDock `variant="glass"`. It is solid where the browser has no backdrop filter and when the visitor asks for reduced transparency. The default stays `"surface"`.

**SiteNav: an `overMedia` page no longer jumps when the bar goes compact.**

- **SiteNav**: with `overMedia`, the expanded bar lies over the picture and takes no room in the page. When the compact pill appeared, the nav still put in the placeholder that holds the expanded bar's room, so everything below moved down by `--site-nav-height` (64px by default), and an in-page link landed that far short. The placeholder is now left out over media. Without `overMedia` nothing changes.

**Table: only body rows fill on hover.**

- **Table**: the ghost hover fill now applies to rows in `TableBody` only. Rows in `TableHeader` and `TableFooter` no longer change on hover: they aren't rows to pick out, and in a pricing grid the package headers lit up like controls.

**TextSequence and ScrollHorizontal.Intro: key words in InlinePills.**

- **TextSequence**: an `InlinePill` among its children now belongs to the sequence. The words inside the pill slide up on their own beats and stay in the plain sentence that names the block (before, a pill's words were left out of the accessible name), and the pill's picture pops in as its first word arrives. Keep the picture static (an `img` or an `svg`). The plain sentence also keeps the text's own spacing now: a full stop or comma right after a pill stays on its word ("remember.", not "remember .").
- **ScrollHorizontal.Intro**: `statement` takes `InlinePill`s. While it holds one, the statement's leading opens to 1.35, so pills on neighbouring lines don't touch.

### Consumer actions

- None, unless you want a page colour: set `--color-paper` (and the steps you need) on `:root` in `brand.css`, and make sure `<body>` has `className="bg-body text-fg"`. Drop any local override of `--color-background-body`, `--color-text-secondary` or `--color-border` that stood in for it.
- Apps that pasted **Pattern — post page**: re-copy it to get the full-width article, or pass `measure="none"` to its `Prose`. Check a post's picture `sizes` if it assumed 40rem.
- None. If you set a menu or a rate card in a **Table** or hand-built rows, switch to **PriceList** to drop the sideways scroll on phones.
- None. To use glass over a backdrop you know, lower `--card-glass-tint` (bar) or `--chat-dock-glass-tint` (window) on the dock's wrapper and check the text against the brightest spot behind it.
- Apps that pasted **Pattern — post page**: re-copy it, or add `tone="muted"` to its `Prose`, to get the grey body text. Nothing changes for other uses of **Prose**.
- None. A `value` passed only to work around this can stay or go.
None. Opt in with `variant="glass"`; raise `--card-glass-tint` over bright pictures so the links keep their contrast.

## 0.4.52

**Accordion: a plain label wraps instead of being cut off, and `size="reading"` covers the label.**

- **Accordion** `variant="plain"` (with or without `flush`): a label longer than its row now wraps and the row grows with it. Before, the label was one line in a fixed 44px row and the rest was cut with an ellipsis, so an FAQ question of more than about 34 characters lost its end on a 390px phone. A one-line row is still 44px. When a label wraps, its `leading` content, `trailing` content and chevron stay beside the first line.
- **Accordion** `size="reading"` on a plain accordion now sets the label at the answer's 17px step (`type-large`) too. Before, the label stayed 14px over a 17px answer, so a question read smaller than its answer.
- `list` and `capsule` rows are unchanged: one line, 44px, truncated.
- New story **Pattern — FAQ (reading, long questions)** and interaction test **a long plain label wraps; one-line rows stay 44px**.

**Placeholders you can read, a marquee that stops for reduced motion, and 44px close and pause targets on phones.**

- **Input**, **TextArea**, **Search**, **PromptBar**, **ChatDock**, **Select** (fix): placeholder text was the disabled ink, 2.1:1 on white and 3.2:1 in dark. It now uses a new token, `--color-text-placeholder` (utility `text-placeholder`): 5.1:1 in light (`#6e6e6e`), 5.0:1 in dark (`#949494`), and the band's muted ink on an inverse or field band. It is still a step lighter than supporting copy, so a hint doesn't read as a typed value. `text-disabled` is now for disabled states only.
- **Carousel** (fix): `autoplay` kept drifting for a reader who asked for reduced motion, unless the app had wrapped it in `<MotionConfig reducedMotion="user">`. The reader's setting now always wins, with or without a `MotionConfig`.
- **ChatDock** (fix): the same for the window's open and close animation.
- **Dialog**, **Panel**, **Sheet**, **ChatDock** (fix): the close button's tap area is 44px on touch screens (the circle stays 36px). **Carousel**'s Pause button too.

**Tab and SiteNav: tabs or links that don't fit no longer widen the page.**

- **Tab**, **SiteNav** (fix): the hidden row both use to measure their items is as wide as every item side by side. On a narrow screen it reached past the edge and the page scrolled sideways (a four-tab group at 360px made the page 377px wide). The row now sits in a zero-size clipped box. Measuring, the More menu and what is shown are unchanged.

### Consumer actions

- None needed. A plain accordion that relied on the ellipsis to hold every row at 44px now shows the whole label on more lines: shorten the label, or use `variant="list"`.
- With `size="reading"`, a plain-text label grows from 14px to 17px. A label that sets its own type (`<span className="type-heading-3">`) looks the same.
- A brand kit that sets its own `--color-text-disabled` to tune placeholders should set `--color-text-placeholder` instead (keep it at 4.5:1 or more on your field fill).
- An app that wrapped a Carousel in `<MotionConfig reducedMotion="never">` to keep it moving under reduced motion: that no longer works, on purpose.

## 0.4.51

**Meter, glass cards, and Stat without its tile.**

- **Meter** (new): one thin bar for a static measure in a known range (a share, a score, a level, capacity used). It fits a table cell, a list row or a card. `value`, `min`, `max`, `label` or `aria-labelledby` (or `aria-hidden` beside a written figure), `valueText`, `size` (`xs` 2px, `sm`, `md`) and `tone` (`primary`, `neutral`). Brand knobs: `--meter-fill` and `--meter-track`. For work in flight keep using **Progress**.
- **Card**: `variant="glass"`, a frosted pane for a card over a picture, a video or a canvas. The tint is the surface colour, so it follows the theme and `tone`. Knobs: `--card-glass-tint` (default 70% in light themes and 88% in dark, which keeps primary and muted text at AA over any backdrop) and `--card-glass-blur` (default 12px). It falls back to the solid surface where the browser has no backdrop filter and when the visitor asks for reduced transparency.
- **Stat**: `variant` picks the frame. `tile` (default) is the bordered tile as before, `plain` is the figure alone for a surface that already frames it, and `ruled` sets a hairline above for editorial figure rows.
- **Stat** and **Stat.Group** now pass `id`, `data-*` and `aria-*` to their root, so a page can anchor, test or animate a figure without a wrapper.

### Consumer actions

- None. If you stripped the Stat tile with `className` overrides, switch to `variant="plain"` or `variant="ruled"`.

## 0.4.50

**Carousel: the follow cursor no longer widens the page.**

- **Carousel** `cursor`: the follow badge now sits in a layer over the row (bleed included) that clips it sideways. Before, a mouse near the page's right edge pushed the badge, and with it the page, up to half a badge wider (a sideways scrollbar on a `bleed` row such as a looping testimonial strip), and the page stayed wider after the pointer left. Above and below the row the badge stays whole. The loop's copy of the items was never the cause: it scrolls inside the row.
- The Carousel root no longer gets `position: relative` when `cursor` is set; the row's frame holds the badge now.
- New interaction test **loop, bleed and follow cursor never widen the page** (fails on 0.4.45: page 1307px wide in a 1280px window).

**Geist font licence ships with the fonts.**

- **Fonts**: the package now includes the SIL Open Font License 1.1 and the Geist copyright notice beside the bundled font files, as `dist/files/LICENSE-geist.txt` and `dist/files/LICENSE-geist-mono.txt`, taken from the installed `@fontsource-variable` packages. `npm run check:pack` fails if either is missing.
- **README**: a Licences section for the fonts, the Rive hand art and GSAP.

**Inverse bands: the primary inverts, so it no longer reads as disabled (gap 4).**

- **Band** `tone="inverse"`: the primary now inverts as it already did on `field`: the band's ink as the fill, the band colour as the label. Before, it kept the dark slate primary (#5a6d85), which sat at 2.98:1 on the navy and read as a disabled button. Measured on the default navy: fill #ffffff on the band 15.78:1, label #011272 on it 15.78:1, on hover (#e1e3ee) 12.34:1, on active (#ccd0e3) 10.29:1, focus ring 15.78:1; disabled (70%) #b3b8d5 with the label at 8.07:1. **Button** `primary`, and checked **Checkbox**, **Radio** and **Switch**, follow it.
- Fixed: on inverse bands the primary's hover and active were overridden by the dark theme's lift toward white (an inverse band also carries `data-theme="dark"`), so a light primary's hover matched its rest state. They now step toward the band on both tones (`stateColors.css`).
- **Brand kit** (new knobs): `--color-brand-surface-primary` / `--color-on-brand-surface-primary` keep a brand's own action colour on its inverse bands when it stands out there. `npx wmds-check` checks the pair (`brand-contrast`).
- **Band** `tone="field"` was already inverted and is unchanged, measured on the default field (#39485c) in light and dark pages: fill #fafafa 8.92:1 against the band and for the label, hover (#e3e5e7) 7.37:1, active (#d3d6da) 6.38:1, disabled (#c0c5cb) 5.36:1.
- New interaction tests **on an inverse band the primary reads enabled: AA label, 3:1 fill, distinct states**, plus the same check **on a field band** and **on a field band in a dark page**.

**npm listing: description, keywords and a README that says what WMDS is.**

- **package.json**: a plain description and npm keywords, so the package shows up in npm search.
- **README.md**: a one-line pitch, install, a quickstart and what's included, ahead of the contributor notes. The component list now matches the package.

### Consumer actions

- None. Apps that added `overflow-x-clip` around a Carousel only to stop this sideways scroll can drop it.
- None. Apps that copy the font files out of the package keep the matching licence file with them.
- Look at any primary button or checked control on an inverse band: it is now light on the band colour. To keep your brand's action colour there instead, set `--color-brand-surface-primary` and `--color-on-brand-surface-primary` in `brand.css` (3:1 against the surface, 4.5:1 for the label).

## 0.4.49

**Search: a one-field signup, with the button inside the field and a validation band.**

- **Search** `actionType="submit"`: the inset action becomes the form's submit button, so a click and Enter both send the form (a newsletter or waitlist signup). Default `button`, as before.
- **Search** `status` and `message`: the pill's border takes the status colour and the message opens in the band under it, as on **Input**. The field is marked invalid and described by the message, and keeps what was typed and its focus.
- **Input**: an inline field keeps an `aria-invalid` passed to it (Search sets it from its own `status`).
- New story: Search → Pattern — newsletter signup (wrap Search in **Field** for a visible label).

### Consumer actions

- None.

## 0.4.48

**IndexList: rows on the page grid, with tags and arrows.**

- **IndexList** `columns="page"` (new): the rows sit on the page grid like a table of posts: the date in the first two columns, the title across the width, and an end column (Journal — Hover Index; Randy, 2026-11-06). Default stays `"tracks"`.
- **IndexList.Item** `tags` (new): a few WMDS `Badge`s at the row's end (on phones they join the meta line).
- **IndexList.Item** `rowLink` (new): the whole row is one link with a quiet fill on hover and keyboard focus.
- **IndexList.Item** `arrow` / `external` (new): an arrow at the row's end (→, or ↗ for another site); `external` opens a new tab and says so.

### Consumer actions

- None.

## 0.4.47

**Table: a ruled grid for pricing tables.**

- **Table** `rules="grid"` (new): a rule between every column and round the outside, so each cell is a ruled box. With a `colgroup` the columns are equal, so packages can head the same columns as the rows under them (Pricing — Ruled Table; Randy, 2026-11-06). Default stays `"rows"`.
- **Table** `stickyHeader` (new, with `rules="grid"`): the header row stays at the top of the page while the rows scroll under it, so each row's column is always clear (Heron-style pricing; Randy, 2026-11-06). `--table-sticky-top` sits it under a fixed nav.
- **TableHead** `wrap` (new): a header cell that holds more than a label (a heading, a price, a button) wraps, sits at the top and gets more room.

### Consumer actions

- None.

## 0.4.46

**Carousel: a quiet Pause button for logo marquees.**

- **Carousel** `autoplay={{ pause: "on-focus" }}` (new): the drift's Pause button stays out of sight until it has keyboard focus, like a skip link, so a logo strip shows no control (Logos — Marquee; Randy, 2026-11-05). It's still in the tab order and still stops the motion (WCAG 2.2.2); hover, focus, off-screen and reduced motion hold the drift as before. Default stays `"visible"`.

### Consumer actions

- None.

## 0.4.45

**Chart.SegmentedRing: a screen-sized gauge that steps through figures.**

- **Chart.SegmentedRing** `size="fluid"`: fills its container's width (square), with the centre figure in the display face at 18% of the ring's width, for a ring that carries a whole screen (Stats — Pinned Counter).
- **Chart.SegmentedRing** `animate="always"`: sweeps from the current fill to each new value, so one gauge steps through several figures instead of jumping or emptying.

**SiteNav `overMedia`: a transparent nav over a full-bleed photo or video.**

- **SiteNav** `overMedia` (new): while expanded, the bar lays over the top of the next section instead of taking room above it, with no fill and the dark theme's light ink, so the footage shows through (Hero — Stage with a backdrop; Randy, 2026-11-01). Scrolled, the compact pill is the usual one. Story **SiteNav → State — over media**, with a test (out of flow, transparent, light ink).

### Consumer actions

- None. Existing sizes and `animate` values behave as before.
- None. For a page that opens on a full-bleed picture or video, pass `overMedia` to the page's `SiteNav`.

## 0.4.44

**Empty states (Rule 22).**
- **EmptyState** (new, Z7–Z9): what takes a list’s place when it’s empty. `kind="first-use"` (what shows up here + the main action), `"no-results"` (names the words or filters; Clear filters via `onClearFilters`, required), `"done"` (a short positive line, no action). Optional 24px icon, no illustrations; at most a quiet "Learn more". Warns on a `no-results` without `onClearFilters` and a `done` with an action. Docs give a sentence template for each kind.
- **Every `empty` slot uses it** (Z7): a plain string in TileGrid, IndexList, TaskRows (table) or LogView `empty` renders an EmptyState (TaskRows’ "Nothing waiting" is a `done`). CalEmbed’s empty state is an EmptyState with the email route as its action.
- **`resultsLabel`** on TileGrid and IndexList (new, Z6): the result count in a status line, read out when it changes ("0 projects match").
- Story **Components/EmptyState → Pattern — filter to zero** (interaction test: the heading and filters stay, the empty state names the filters, the count is announced, Clear filters brings everything back).

**Loading states (Rule 21).**
- **`useDelayedLoading(loading, { delay, minDuration })`** (new, Y7): show an indicator only after 400ms, and keep it at least 400ms once shown. Input and TextArea use it for their spinner.
- **Input / TextArea `loading`** (Y4): the field carries `aria-busy`, and a status line says what's happening (new `loadingLabel`, default "Checking…").
- **Reduced motion** (Y6): every spinner holds still (Button, Input, TextArea, Checkbox, Switch, Status ring); the words carry the state.
- **400ms timing everywhere WMDS loads** (Y7): Checkbox, Switch and IconButton spinners, and the LinkTile, Stat and LogView skeletons wait 400ms (room kept at once) and stay at least 400ms. Busy state and blocking start immediately.
- **LinkTile `loading`** (Y4): busy with words for screen readers (new `loadingLabel`, default "Loading…"), no longer hidden.
- **Button loading look** (Y8): keeps the role's own fill (a primary stays primary) with the spinner; the grey fill read as disabled. Default labels are a send ("Sending…", "Sent", "Try again"), and Button warns when `status="loading"` has no `statusLabels.loading`.
- **Button `status`** (Y8): one width through idle, loading, success and error (no resize), so a "Sending…" label never moves the layout. Still `aria-live`, focusable, and repeat presses are ignored while loading. Docs: in forms, success hands over to the confirmation.

- **Progress** (new, Y9): a progress bar for waits over 10 seconds, uploads and exports. Label, "3 of 12 files" or a percentage, time left, Cancel (required unless `cancellable={false}`), `status="error"` with `message` and Retry (`onRetry`). `role="progressbar"` with values and `aria-valuetext`; screen readers hear every 10% and "… complete", not every tick. Indeterminate only without a total; still under reduced motion. Stories: upload with a count, export percentage, no total, failed with retry, complete.

### Consumer actions

None required. Replace hand-built empty messages with **EmptyState**, pick the kind, and pass `resultsLabel` on filtered lists.
Button `status` defaults changed from "Processing / Success / Error" to "Sending… / Sent / Try again", and loading keeps the button's own fill: pass your own `statusLabels` (Button now warns when the loading label is missing). Wrap your own loading indicators in `useDelayedLoading`. Give send buttons real `statusLabels` ("Sending…").

## 0.4.43

**AppShell `asideMode="inset"` and a `toolbar` slot.** From `lg`, an inset aside is a raised card floating inside the page surface, under the title bar and the toolbar, 12px from the end and bottom edges (radius-surface-md, border, shadow-lg). The page narrows beside it and is never covered. Its header is the title bar's 56px band, with the title and description centred. The new `toolbar` prop / **AppShell.Toolbar** slot is a full-width band under the title bar; with an inset aside it spans above both. Below `lg` the aside is the overlay **Panel**, as in the other modes. New `asideFooter`: actions pinned under the aside's scrolling body (Copy, Reset), in every mode (the **Panel** `footer` in overlay). Fixed for docked and inset asides that start open: the server and the first paint no longer render the overlay **Panel** before the desktop query runs (it caused a hydration mismatch and a flash of the overlay). Story **Components/AppShell → State — aside inset, with a toolbar** (interaction test: inside the surface, under the toolbar, 12px gap, 56px header, page not covered, footer pinned).

**Contributors: release notes as files, and releasing as its own step.**

- Feature branches add a release note as `changes/<topic>.md` instead of editing `CHANGELOG.md` and the version, so two open branches no longer conflict. `npm run release:prepare` folds the notes into one entry and bumps the version once, on its own **Release 0.x.y** branch. `npm run check:changelog` also checks the notes. See `AGENTS.md` → **Releases**.
- The **report-wmds-gap** skill's contributing steps say to add a `changes/` note.
- `src/package.manifest.ts` lists one component per line, sorted.

### Consumer actions

None required. For a live-controls panel that should sit inside the page (the patterns gallery's Type panel), pass `asideMode="inset"`, move the view toolbar into `toolbar`, and put the button that opens the aside at the toolbar's end.

## 0.4.42

**Notice: an inline callout for page notes and failed sends.**

- **Notice** (new) — an inline callout for closures, buyouts, "account not connected", "sync failed" and a form that couldn't send. `tone` = `neutral` \| `info` \| `success` \| `warning` \| `error`, with `title`, copy as `children`, and an `action` slot (a **TextLink**, a small **Button**, or a row of them). The fill is the tone mixed into the current surface, so it reads in dark mode and in toned sections. `live` announces a notice that appears after load (`alert` for `error`, `status` otherwise), or pass `live="alert"` / `live="status"` to choose. `dismissible` adds a Dismiss button that hands focus to the next control; `dismissKey` remembers the dismissal in `localStorage` (`wmds-notice:<key>`). See **ADR-0050**.
- Patterns: **Components/Notice → Pattern — holiday closure**, **Pattern — private buyout**, **Pattern — account not connected**, **Pattern — sync failed**.
- The sketch request story's failed-send message (IntakeModal) is now an error **Notice** instead of a hand-built red block.

### Consumer actions

- None. Apps with a hand-built `role="alert"` block can swap it for `<Notice tone="error" live>`.

## 0.4.41

**Combobox: a searchable select for long lists.**

- **Combobox** (new): the **Input** pill with a search icon over a **Dropdown** listbox that narrows as people type, for lists of 16 or more (Dropdowns C7): fonts, countries, industries. WAI-ARIA combobox with list autocomplete: focus stays in the field, ↓ / ↑ move, Enter picks, Escape closes and then clears, and a polite live region says how many results there are. Same `label`, `description`, `size`, `width`, `status` and `message` as **Input**; options take **Dropdown.Item** `start` / `end` slots and hidden `keywords`. It renders the first `maxResults` (50) matches, so a list of thousands stays quick, and says how many more there are. `allowCustom` keeps typed text that matches nothing; `name` adds a hidden input for forms. New exports `Combobox`, `filterComboboxOptions`, `ComboboxOption`, `ComboboxProps`.
- **useDropdownMenu** (internal) `editable`: a text-field trigger keeps its characters, Space, Home and End.
- Stories **Combobox → Default**, **Long list (1,800 options)**, **Validation**, with interaction tests (keyboard path, filtering, Escape twice, focus stays in the field, a pick leaves other controls alone).

### Consumer actions

- None. To replace an **Input** + `<datalist>`: `<Combobox label="Headings font" options={fonts} value={family} onValueChange={setFamily} />`.

## 0.4.40

**AppShell: the phone page picker stays on one line.**

- **AppShell** `menuButton="picker"`: a long page name wrapped the chevron onto a second line, because Button's label couldn't shrink. The name now ends in an ellipsis and the chevron stays beside it. The story uses a long title and its test checks both.

### Consumer actions

- None.

## 0.4.39

**AppShell: the phone page picker's chevron is a plain glyph.**

- **AppShell** `menuButton="picker"`: the chevron after the page name was a filled square (Button `endIcon`, which is a menu trigger's square); it's a plain muted chevron now.

### Consumer actions

- None.

## 0.4.38

**AppShell: a page picker on the phone menu button.**

- **AppShell** `menuButton="picker"` (new): below `lg` the menu button shows the icon, the current page (`title`, truncating) and a chevron, standing in for the title, so a long page name isn't cut to one word ("Hero — Feature Center ▾"). Its name is `labels.menu: title`. The `h1` stays in the page for screen readers and is visible from `lg`.
- Story **AppShell → State — phone, page picker**, with an interaction test.

### Consumer actions

- None.

## 0.4.37

**AppShell: a docked aside you can use while watching the page, a labelled phone menu button, and titles that end in an ellipsis.**

- **AppShell** `asideMode` (new): `overlay` (default, unchanged) or `docked`. Docked, from `lg`, the aside is a raised column beside the page (320px), and the page narrows to make room instead of being covered: for controls you use while watching the page change, like a font panel. It's a `complementary` landmark named by its title; Close or Escape from inside returns focus to the button that opened it. Below `lg` it's the overlay **Panel** either way. New exports `appShellAsideModes`, `AppShellAsideMode`.
- **AppShell** `menuButton` (new): `icon` (default, unchanged) or `label`, the icon plus `labels.menu` as visible text on the phone menu button (Header rule N7), for when the glyph alone doesn't say what the menu holds. New exports `appShellMenuButtons`, `AppShellMenuButton`.
- **PageHeader** `variant="app"`: a long title ends in an ellipsis on one line instead of wrapping out of the 56px band.
- Stories **AppShell → State — aside docked** and **State — phone, labelled menu**, with interaction tests (the page narrows, no dialog, focus returns on Close and Escape; the labelled button opens the menu).

### Consumer actions

- None.

## 0.4.36

**Colour fixes from building every component in light and dark: fills that vanished, the navy on the dark body, invalid hovers, and a primary Button on a band.**

- **`--color-accent-muted`** (and `--color-secondary`, which reads it): `#ebebeb` light (was the body's `#f8f8f8`), `#363636` dark (was the surface's `#262626`). The selected NavList pill, empty StepProgress segments, secondary Badges and Buttons, the AppShell avatar, Chips, and the Dropdown and Select item hover now show on the body and the surface.
- **`--color-brand` in dark** is `#5566e0`, the navy's hue lifted (was `#011272`, 1.09:1 on the dark body): 3.58:1 on the body, 3.14:1 on the surface, white on it 4.81:1. The PromptBar send button, the selected SelectableCard border, the filled StepProgress segment, FooterReveal, TextSequence and TextSequenceShape marks now read in dark. **`--color-brand-surface` defaults to `#011272` itself** (it was `var(--color-brand)`), so `tone="inverse"` bands keep the deep navy in dark, and a client's own brand surface still wins.
- **Dark status hovers:** `--color-{error,success,warning,info}-hover` mixed `108%` with white, which is invalid, so the browser dropped them. They're `88%` with white now, the same lift as the primary.
- **Primary on a field band:** inside `tone="field"`, `--color-primary` inverts to the field's ink with the field colour as its label (Randy, 2026-10-29). A primary Button on a field band was the band's own colour, since the field defaults to the primary. Inverse bands are unchanged (they take the dark, or the client's dark, primary).
- **Type scale metadata:** `astryxTypeScale` lists display line heights 1.05 / 1.1 / 1.15, matching typography.css (it said 1.15 / 1.2 / 1.24).
- **FooterReveal.Ruled** in dark keeps the deep navy ink on its white field.
- Tests: no `color-mix` above 100%; the secondary fill separates from body and surface in both themes; the dark brand's contrast; the field primary inversion; the type metadata matches the CSS.

### Consumer actions

- None required. Look at dark mode where you use `bg-brand` / `text-brand` as a large field: it's the lighter `#5566e0` now. Use `--color-brand-surface` (or a `tone="inverse"` Band) for a deep navy section in dark.
- If your brand stylesheet sets `--color-brand` for dark, keep it at 3:1 or more on `--color-background-body` and white at 4.5:1 or more on it.

## 0.4.35

**Contact and booking forms: two steps, booking after the request, a way out above the calendar, and nothing lost on close.**

- **IntakeModal** (Contact and booking forms T7, T9):
  - Two steps by default (`steps` was 4): details, then the optional booking. The confirmation isn't counted.
  - New `hasAnswers`: with typed answers, Close and Escape ask "Discard your answers?" (Keep editing, focused / Discard).
  - New **useIntakeUrlState**: keeps `?sketch` in the URL while the modal is open. The link can be shared, a refresh reopens it, and Back closes it.
- **CalEmbed** (T8): the "Skip, just email me" link sits **above** the calendar, so on a phone it's visible without scrolling past the month. With no embed (not set up, or it failed), the email route shows inside the empty state straight away.
- **CalEmbed stories:** "Pattern — skip in footer" is replaced by **Pattern — skip above the calendar** (`CalEmbed.Skip` in `Card.Header`). The pasted pattern id changes, so `wmds-check` reports `pattern-removed` for copies of the old one: move the skip above the calendar.
- **IntakeConfirmation** (T2, T3): one "what happens next and when" sentence: `email` and `replyWithin` (default "within one business day") give "We'll email you at {email} within one business day with a few times that fit."; the booked variant names `bookingTime` in it. `summary` shows as "You told us: “…”". Then `contact`, then Done. New export `intakeConfirmationReplyWithin`.
- **IntakeModal**: no Back on step 1; the WM mark and wordmark take the ink in dark mode (navy on near-black failed 3:1).
- **IntakeHoneypot** and `isIntakeHoneypotFilled` (new, T4): a spam trap people never see or reach (`aria-hidden`, `tabindex="-1"`, no autofill). Drop requests where it's filled, on the server, with rate limits. No CAPTCHA.
- Stories **Components/IntakeModal → Pattern — sketch request** (details → optional booking → confirmation; "Send my request"; reply time under the form; contact details on the confirmation) and **Pattern — send failed** (answers kept, Try again, email route; T5, T6). Interaction tests cover the URL, the discard question, both steps, Back keeping answers, the skip above the calendar, the failure and the honeypot.

### Consumer actions

- Pass `steps={2}` or drop `steps`, and move the booking after the details are sent.
- Pass `hasAnswers` while the visitor has typed something, and keep answers in your state.
- Open the modal with `useIntakeUrlState`, and give the form its own page too (see wmds-patterns Contact — Sketch Page).
- Add **IntakeHoneypot** and check it on the server.
- On the confirmation, pass `summary` and `contact`. Pass `email` so the sentence names it, and change `replyWithin` if one business day isn't true for you.
- If you placed `CalEmbed.Skip` after the calendar (for example in `Card.Footer`), move it to `Card.Header`, above the calendar.

## 0.4.34

**Required and optional fields: mark the exception, read the badge with the field, never on autofill. Field width and form layout: widths that hint at the answer, a State select, side labels only on wide screens, and counters that don't cut text. Dropdowns, radios and checkboxes: a native Select for forms, bigger boxes with visible borders, and errors on Continue.**

- **Field** `description` sits **between the label and the control** (was below; Labels and placeholders F8), so every hint is read before typing. New **`counter`** prop: a character counter, the one helper that stays below the control. Both join the control's accessible description (hint first). New test **fieldHintOrder.test.ts**.
- **IntakeForm**: hints above their fields; the details counter ("67 / 400") uses `counter`, below the box. Company's hint is "So we can read up on you first."
- **Input** `endBadge` (Required and optional Q8):
  - Screen readers hear the badge as part of the field's description, after the hint.
  - With a status icon, the icon comes first, then the badge (it used to be the badge, then the icon).
  - The field keeps room for the badge, so a long value stops before it. A new interaction test checks this at phone width.
  - Input warns in the console when `endBadge` sits on an autofill field (`autoComplete` name, email, tel, password, address or organization fields).
- **wmds-check** `badge-on-autofill` (new, error): fails an Input with `endBadge` on an autofill field. Put "(optional)" in the label there.
- **IntakeForm** (Q2, Q7, Q9):
  - Name, email and project details carry `aria-required`.
  - The website field is now labelled "Your website", with an "Optional" badge and a stated use ("So we can see what you have now.").
  - **Company is off by default** (`company` turns it on). It's labelled "Company (optional)", since it's an autofill field.
- **Field width** (Form layout L7): **Input** and **Select** take `width` in characters (`2ch`, `4ch`, `5ch`, `10ch`, `20ch`; default `full`) for fixed-length answers, never wider than their container. The label and hint keep their own width. A short field keeps its width when an error shows; the status band under it is at least 18rem wide, so the message reads on one or two lines. Story **Components/Input → Pattern — field widths** (city, state and ZIP share a row).
- **State select** (L7): `usStateOptions` (new export) lists the 50 states and DC as two-letter abbreviations. Story **Components/Select → Pattern — US state**.
- **Select `native`** (Dropdowns C8): the browser's own `<select>` in the WMDS shell, with the same chevron, sizes and focus ring, and 16px text on touch. The phone opens its own picker, typing jumps to an option, the browser can autofill it (`autoComplete="address-level1"`), and it submits with a plain form. It's the default when a Select has `name` or `autoComplete`. The custom listbox stays for toolbars, filters and menus with icons or counts (native options are text only). New `required` prop.
- **Select** `description` sits above the trigger (Labels F8), like Input, TextArea and Field.
- **Field** `orientation="horizontal"` (L8) puts the label beside the control only from `lg` (1024) and stacks below it. Use it for dense app settings only, never marketing or contact forms.
- **IntakeForm counter** (L9): no `maxLength`, so a long paste stays whole. The counter says "N characters left" or "You have N characters too many". A screen reader hears it once typing pauses, not on every keystroke. Over the limit, the error band repeats the counter's words ("You have 7 characters too many"), and the counter line hides while the band shows: one message, not two. `intakeCounterText` is exported. Story **Pattern — over the character limit**.
- **IntakeModal footer** (Buttons U6, U8): Continue comes first and stays enabled; Back follows as a `ghost` button. **IntakeForm `submitCount`** (new): the caller counts Continue presses. From the first press, every field shows its error. Two or more errors put an **ErrorSummary** at the top and focus it; one error focuses its field (V5, closes gap #49). `continueDisabled` is now discouraged. Story **Components/IntakeModal → Pattern — errors on Continue**.
- **Select**'s empty-choice text ("Select…") uses `text-muted`, which clears 4.5:1. It was `text-disabled`, which failed axe.
- **StepProgress** names its progressbar ("Step 1 of 4"), fixing a known axe violation.
- **Checkbox and Radio** (Dropdowns C3, C4):
  - The box is 24px (`md`; `sm` grows to 24px on touch screens).
  - Rows are 44px tall on touch screens.
  - The empty box's border uses `border-control`, which clears 3:1 (it was 1.3:1).
- **PillGroup** `label` (new): a visible question above the pills that names the group (C2, C9). `aria-label` is now optional, for a question shown as a heading right above.
- **Docs** (C7, C9): when to use Select, Switch, SegmentedControl, PillGroup and SelectableCard. The Select "with label" story now has 8 alphabetical options, and the PillGroup story starts with nothing selected.
- **Stories:** the Input badge stories use a website field with "Optional", not an email field. They add "Pattern — end badge with a long value" and "Pattern — end badge + status icon". The validation morph demo drops its badge from the email field.

### Consumer actions

- Run `npx wmds-check`, and move any badge on a name, email, phone, password, address or company field into its label ("Business email (optional)").
- Mark the exception: in a mostly-required form, badge the optional fields "Optional".
- `IntakeForm` no longer shows Company unless you pass `company`. The website field's accessible name changed from "Link" to "Your website".

- Give ZIP, phone, year and state fields a `width`, and use `usStateOptions` for a State select with `autoComplete="address-level1"`. Remove `maxLength` from text people write, and show a counter instead.
- Form Selects with `name` or `autoComplete` are now native; pass `native={false}` to keep the custom listbox (needed for options with `start`/`end`).
- IntakeModal: stop passing `continueDisabled`. Count Continue presses into IntakeForm's `submitCount` instead, and note that Back is now a ghost button after Continue.
- Give **PillGroup** a `label` (the question).
- `Field orientation="horizontal"` now stacks below 1024px. If you relied on side labels on tablets, that changes.
- If a **Field** `description` is a character counter, pass it as `counter` so it stays below the control.

## 0.4.33

**Cards can take their own tone, and a Carousel can drift on its own with a Pause button and a follow cursor.**

- **Card** `tone` (new): `inverse`, `field` or `light`, the same scopes **Band** uses, so a card can stand apart from its section (testimonials, offers). Everything inside re-skins. New export `cardTones` / `CardTone`.
- **`[data-theme="light"]`** now scopes the light palette (colors.css and stateColors.css), so a light card or block works inside a dark or toned section.
- **Carousel** `autoplay` (new): drifts the row slowly back and forth (`true` or `{ speed }` in px a second). It holds on hover, on focus inside the row, during a drag or a scrub, off screen and in a hidden tab, and never runs under reduced motion. A **Pause** / **Play** button sits beside the scrubber (WCAG 2.2.2).
- **Carousel** `loop` (new): the items repeat seamlessly. A copy follows the last item (hidden from assistive tech, `inert`), and the row wraps back as it passes one full set, so it never ends; with `autoplay` it drifts one way. No scrubber or counter with a loop.
- **Carousel** sets **`--carousel-velocity`** on its root while the row moves: -1 to 1, which way and how fast, smoothed by a Motion spring and easing back to 0 when it stops (always 0 under reduced motion). Use it straight, without a CSS transition. Items can lean or skew with it, e.g. `rotate-[calc(var(--carousel-velocity,0)*8deg)]`.
- **Carousel**: a row you can drag no longer selects text (`select-none` while it overflows), so a press-and-drag doesn't paint selection over the items.
- **Carousel** `cursor` (new): a decorative badge that follows a mouse over the row (fine pointers that can hover), e.g. a hand icon that says "drag me".
- **Carousel** reads reduced motion through Motion's config, so a `MotionConfig reducedMotion` around it is respected (no change under the default `user`).
- New tests: **cardTone.test.ts**, and Carousel interaction tests **autoplay drifts, holds on hover and focus, and pauses**, **autoplay never runs under reduced motion** , **loop repeats the items seamlessly and wraps back** and **--carousel-velocity follows the row's movement and settles to 0**. New stories **Card → Reference — tones** and **Carousel → Reference — autoplay with a follow cursor**.

### Consumer actions

If your brand stylesheet sets colours on `:root` only, also list `[data-theme="light"]` (`:root, [data-theme="light"] { … }`) so a `tone="light"` card picks them up.

## 0.4.32

**Errors and validation: an error summary, errors announced as errors, no lost typing, and no iOS zoom. Labels and placeholders: every field named, the hint above the field, and inset buttons you can tap and see focused.**

- **ErrorSummary** (new): "There's a problem" at the top of a form after a failed submit, one link per error in the field's own words. It takes focus when it appears, and each link moves focus to its field (V5). Story **Components/ErrorSummary → Pattern — form with an error summary**; interaction test **Internal/Interactions/ErrorSummary**.
- **Input, TextArea, Checkbox, Radio, Switch, CheckboxGroup, RadioGroup**: the status band reads a visually hidden "Error:" or "Warning:" before the message, so screen readers hear what kind of message it is (V6).
- **Status without a message** (V10): those components warn in the console when `status="error"` or `"warning"` has no `message`. **wmds-check** `status-without-message` (new, error) catches it in app code. A status-only success tick is fine.
- **Input** keeps the same `<input>` when a status appears. It used to swap its wrapper and remount the field, which dropped focus and, in an uncontrolled field, **what people had typed** (V4).
- **No iOS zoom:** Input, TextArea and Search (`sm` and `md`) and PromptBar set 16px text on touch screens (`pointer: coarse`), so Safari doesn't zoom the page when a field gets focus. Fine pointers keep 12px / 14px.
- **IntakeForm** default messages follow V1: "Enter your email address." for an empty field, "Enter an email address like name@example.com." and "Enter a website address like example.com." for a broken rule (were "Please enter a valid email address." / "…URL.").
- Unit test: every status band's message clears 4.5:1 on its band in light and dark (V7: 4.62–6.97:1 measured).
- **A success tick only** (V8): a status-only `success` on Input or TextArea shows the tick and keeps the normal border (it also turned the border green).
- **The hint sits above the field** (Labels F8): Input and TextArea render `description` between the label and the field, and keep it when a status message shows (it used to sit below and hide behind the message). Story **Components/Input → Pattern — hint with an error**.
- **Label required** (F7): **wmds-check** `missing-label` (new, error) fails an Input, TextArea, Select or Search with no `label`, `aria-label` or `aria-labelledby`. Hide a label (`aria-label`) only on a field alone with its button: search, a one-field newsletter.
- **Search** takes a `label` prop: the field's name for screen readers, which may stay hidden (F10). It warns in the console when there's no label at all.
- **Inset buttons** (F10) in Search, PromptBar and CopyField get a 44px tap area on touch screens, and show their own focus ring. The pill's ring now marks only the field (Search used to ring the whole pill for the button too; PromptBar and CopyField hid the button's ring).
- **No placeholders in forms** (F9): IntakeForm drops its placeholders ("https://", "What should feel different…"), and the stories no longer put examples in placeholders. Search keeps one, naming the action.

### Consumer actions

None required. Fix any `status="error"` / `"warning"` without a `message` that `npx wmds-check` reports; say what's wrong and how to fix it. After a failed submit, add **ErrorSummary** at the top of the form (copy the Pattern). On phones and tablets, field text is now 16px. Give every field a `label` (fix what `npx wmds-check` reports as `missing-label`); pass `label` to Search; move examples and formats out of placeholders into `description`. If you style around the hint, it now renders above the field.

## 0.4.31

**SiteNav's phone menu follows the Header rule: a "Menu" button that becomes "Close", a full-height panel under the bar, and a link tap closes it.**

- **HeroIntro** `actions` (new): the CTA row under the heading and description, one primary and an optional secondary (Hero rule R2); left on phones, centred from `md`. New story **Pattern — with description and actions**. Story copy is shorter, so the intro holds 3 lines at 390: "A design studio in Austin. / We help brands stand out online." (**HeroIntro**, **HeroTileStack**, **FooterReveal** stories).
- **SiteNav** `mobile` menu (below `md`), rebuilt to Header and mobile menu rules N5–N8:
  - The trigger is a **Button** with an icon and a visible word, "☰ Menu", that becomes "✕ Close" in the same place (QA #28). The word is the accessible name (was an icon-only button named "Open menu" / "Close menu"). At least 44px tall.
  - The menu opens as a full-height panel **under the bar**, not a side **Sheet**. The bar stays live, so Close sits where Menu was. The panel is a dialog: focus moves to its first link, Tab cycles through the bar and the panel, the page behind is inert and doesn't scroll, Escape or Close closes it, and focus returns to Menu. It closes when the window widens past `md`.
  - **Tapping any link in the menu closes it** (QA #25; it used to stay open over the page).
  - **SiteNav.MobileLink** rows are 56px and full width. The current page is marked by weight and the selected fill plus `aria-current="page"`, not colour alone.
  - `mobileAction` (new): the main action, pinned to the bottom of the open menu.
  - With `mobile`, the bar's `end` actions give way when brand + actions + Menu don't fit (measured, not a fixed width), so Menu keeps its word; `mobileAction` carries the main button there. Below `md` the actions and Menu sit at the trailing edge.
  - `mobileTitle` is now a string (the dialog's accessible name).
  - New interaction tests **Internal/Interactions/SiteNav → phone menu…** (390), **phone menu at 320** (N7) and **phone bar: trailing edge**.
- **SiteNav** full bar: a wordmark **SiteNav.Brand** and the Menu button pull their own 16px padding past the edges, so the wordmark and the Menu word line up with the content edges (hit areas unchanged; the compact pill keeps its padding). The bar's give-way check measures the slots' margin boxes instead of `scrollWidth`, so that pull doesn't hide a CTA that fits: "Get my free sketch" stays in the bar from 390 (N9). The Menu/Close button is quiet in both states (ghost hover and press fill only). While the phone menu is open, the bar's actions hide, so the menu's own action is the one CTA on screen. New interaction test **phone bar: wordmark and Menu word sit on the content edges**.
- **Breakpoints rule P5:** every `sm:` (640px) variant in WMDS moves to `md:` (768px): **Field** label column, **TileGrid** `--tile-grid-cols-sm` (now from `md`), **Breadcrumb** gap and label width, **FooterReveal** wordmark size, **Carousel** `--carousel-item-sm` and caption width, the Post page / Resource detail / Filter panel / Profile typography guides, and story Show code. Layout changes only between 640 and 767px, where these now keep their phone layout. New unit test: no `sm:` and no one-off `min-[…]` / `max-[…]` breakpoints anywhere in `src`.
- `lib/dialogOverlay` exports `tabbablesIn` and `inertAllBut` (internal helpers, also used by SiteNav).
- **ChatDock**: its 40rem chat column is documented as the text-only exception to Container width W5.

### Consumer actions

If you pass `mobile` to **SiteNav**, also pass `mobileAction` (usually the same **Button** as your bar CTA) so small phones still reach it when the bar is too tight for it. Keep the bar's CTA label short (about 12 characters) so it fits beside Menu at 390. Tests that find the trigger by `aria-label="Open menu"` now find it by its text, `getByRole("button", { name: "Menu" })`, and the open menu is a `dialog` named by `mobileTitle` (default "Menu"). `mobileTitle` must be a string. Re-copy any **Pattern** whose Show code used `sm:` (the generated `docs/patterns` show which changed). `--tile-grid-cols-sm` and `--carousel-item-sm` keep their names but now apply from 768px.

## 0.4.30

**Capitals are tracked 0.08–0.12em (Eyebrow rule E3).**

- **HeroIntro** is left-aligned on phones, where it runs 3+ lines, and centred from `md` (Headings H8). The default step's heading now spans columns 2–11 from `lg` (was 4–9), so a 12-word intro holds 2 lines; `description` keeps the 6-column measure (4–9). Story copy is 12 words or fewer ("A design studio in Austin, Texas. / We help brands stand out online.") across **HeroIntro**, **HeroTileStack** and **FooterReveal** stories.
- **`type-lead`, `type-large`, `type-body` and `type-reading`** set `text-wrap: pretty`, so a lone word doesn't end a paragraph.
- **HeroIntro** `lead` is renamed **`firstLine`** (it's the heading's first line, not a lead paragraph). `lead` still works as a deprecated alias and warns in development. New optional **`description`**: a lead paragraph under the heading, `type-lead` in ink (Lead rules L7, L8). Story Show code updated: **Components/HeroIntro**, **Components/FooterReveal** and **Components/HeroTileStack** marketing hero patterns.
- **Accordion** `size` (new): `ui` (default, 14px muted panel text) or `reading` (17px regular in ink) for FAQ answers and service descriptions (Body rules B7, B9). New unit test.
- **IntakeConfirmation** body is `type-large` (regular), not `type-heading-2`: it's a paragraph (B4).
- **Guides/PostPage** lead sits in ink (was muted) and is shorter, about 2 lines at 390 (B9, L8).
- **Foundations/Typography** docs: `type-body` 14px is for app UI; marketing paragraphs use `type-large` or `type-reading` (B7); `type-reading` 1.65 is the long-form exception (B1).
- **`type-large` is regular weight (was semibold; Body rule B4, Randy 2026-10-26: "regular or lighter when it's 1.5rem and below").** `--text-large-weight` is a documented knob for a face that needs more weight.
- **`type-eyebrow`** tracking is **0.08em** (was 0.05em): `--text-eyebrow-tracking`. Affects **SectionCaption**, **IndexList** captions, **DescriptionList** `variant="mono"`, **FilterPanel** titles and anything on `typographyClass("eyebrow")`.
- **`typographyClass("overline")`** tracks 0.08em (was `tracking-wider`, 0.05em).
- **Badge** `mono` and **Button** `mono` track 0.12em (was 0.14em).
- Story Show code updated: **Components/FooterReveal → Marketing page pattern** (its column labels).
- New unit test: every uppercase class string in WMDS tracks 0.08–0.12em.
- **SectionCaption** `as` defaults to **`p`** (was `h2`): a caption in capitals is an eyebrow, not a heading (Headings H6, Eyebrow E6). It still names a region through `id` + `aria-labelledby`. **FilterPanel**'s "/ Filters" title and the post page's "/ Metadata" follow.
- **PageHeader** `as` (new): `h1` / `h2` / `h3`, so the title's level follows the page outline (Headings H1). Defaults are unchanged (`app` → `h1`, `page` → `h2`).
- New interaction test **Internal/Interactions/Heading levels**.
- **Every display step** (`type-display-hero`, `-xl`, `-1`, `-2`, `-3`) sets `overflow-wrap: anywhere` (Display rule D5, WCAG 1.4.10): a long word breaks instead of widening its flex or grid track and scrolling a 320px page sideways. `type-display-hero` and `-xl` used `break-word`, which still overflowed inside flex and grid. Normal copy sets as before. New interaction test **Internal/Interactions/Display type**.
- **`type-lead`** (new, `typographyClass("lead")`): the one paragraph under a page's H1 that sums the page up (Lead paragraph rule L7). 18px on phones to 21px (`--text-lead-size`, about 1.25× the 17px reading body), regular weight, 1.45 leading; use it at the 42rem measure in `text-fg`. Nothing uses it yet, so nothing changes until you adopt it.
- **Button** and **IconButton** `disabled` stays in the tab order (Buttons rule U6): it sets `aria-disabled` instead of native `disabled`, ignores clicks, Enter and Space (a disabled submit button no longer submits its form, including on Enter in a field), and shows no hover or press feedback. Disabled dims to **70%** (was 50%), so every role's label keeps 3:1 against its fill in light and dark (unit test). **Button** `disabledReason` (new) shows why beside the button (`type-supporting`, muted) and is read with it through `aria-describedby`. `pressScaleClass` skips `aria-disabled`. Story **Components/Button/Button → Reference — disabled**; new interaction test **Internal/Interactions/Button disabled**.
- **Band** `spacing="lg"` is **64px on phones** and 96px from `md` (was 96px everywhere; Spacing rule S8). `md` stays 48px. A hero or closing band on a phone loses 32px above and below.
- **Button**, **LinkTile** and **SiteNav** menu links follow the same rule: `external` keeps the same tab (with the external icon on Button and LinkTile), and new **`newTab`** opts in to a new tab and the spoken hint. **PostPage** share links and **ResourceDetail** "Visit" now stay in the tab. **Minor behaviour change.**
- **TextLink** `external` opens in the **same tab** (was a new tab; Links K9). It still shows the external icon. New **`newTab`** opt-in sets `target="_blank"`, `rel="noopener noreferrer"` and adds "(opens in a new tab)" to the accessible name. **Minor behaviour change.**
- **FooterReveal** social links open in the same tab (were a new tab for `https`; K9) and are at least 24px wide (K6). `FooterRevealSocialLink` gains an optional **`ariaLabel`**. **FooterRevealRuled**'s email link no longer opens a new tab. Story hrefs are real-looking, and the X link is named "WhatMatters on X".
- **IconButton** docs: don't disable icon buttons (U6). Hide the action, or keep it enabled and explain on press. No reason slot was added.
- **Button** `role` docs: on a page background the secondary level is `outline` (U1/U4). The filled `secondary` pill doesn't reach 3:1 against the page (logged as a gap; no visual change in this release).
- **SiteNav** docs record the **K7 navigation exception**: nav links have no underline; hover shows the ghost pill and darker ink, and the focus ring stays.
- **Breadcrumb** link crumbs are 24px tall targets (were 20px; Links rule K6, WCAG 2.5.8). Padding plus an equal negative margin, so the row does not move; the focus ring is 2px taller. New interaction test **Internal/Interactions/Link targets**.
- **Display type (Rule 3, D1/D2):** `type-display-1` leading **1.05** (was 1.15) and tracking **−0.03em** (was −0.04em); `type-display-2` **1.1** (was 1.2), new `--text-display-2-tracking` **−0.02em**; `type-display-3` **1.15** (was 1.24), new `--text-display-3-tracking` **−0.01em**; `type-display-hero` tracking **−0.03em** (was −0.04em). `--font-display-tracking` still overrides every step for a caps face. New unit test.
- **FooterReveal** headline is `type-heading-1` (was `type-display-1`): the fitted wordmark is the footer's one display moment (D9). The wordmark stays hidden from screen readers and is exempt from D1/D2 as a logo graphic.
- **Foundations/Typography** docs: heading steps sit two apart on the 1.2× ramp (≥ 1.25× between levels, Headings H7); an eyebrow and its heading are one spacing unit (H4, E5). The ramp is unchanged.
- **FooterReveal** sample headline is sentence case, "We build WhatMatters" (was Title Case; Headings H6). Show code changed in **Components/FooterReveal → Marketing page pattern**, **Marketing hero pattern**, **Marketing hero with gallery intro** and **Sequenced marketing hero**.

### Consumer actions

Re-copy the four **Components/FooterReveal** patterns named above if you pasted them (and write your own headline in sentence case). In your own code, give uppercase text `tracking-[0.08em]` (or use `type-eyebrow`) instead of `tracking-wider`. Labels are slightly wider; check eyebrows and mono badges at 390. A **SectionCaption** that should stay in the heading outline needs `as="h2"`; a test that finds it with `getByRole("heading")` now needs `getByText`. If your app sets subtext in `type-large` and wants the old weight, set `--text-large-weight: 600`. **HeroIntro:** rename `lead=` to `firstLine=` (re-copy the FooterReveal and HeroTileStack hero patterns); `lead` keeps working until a later release. **Disabled buttons are now focusable** (`aria-disabled`): a test that used `toBeDisabled()` on a WMDS Button or IconButton needs `toHaveAttribute("aria-disabled", "true")`, and code that read `button.disabled` reads `aria-disabled`. Prefer an enabled button plus an error on submit; when you keep one disabled, pass `disabledReason`.

If a **TextLink**, **Button**, **LinkTile** or **SiteNav** menu link with `external` must keep opening a new tab, add `newTab`. Give a one-letter FooterReveal social label an `ariaLabel`.

## 0.4.29

**SiteNav's phone menu button says what it does.**

- **SiteNav** mobile menu trigger says what it does: its label is "Close menu" while the sheet is open ("Open menu" when closed), it sets `aria-haspopup="dialog"`, and `aria-controls` points at the sheet's dialog while it is open (omitted when closed, since the sheet is unmounted). **Sheet.Content** takes `id` (new), set on the `role="dialog"` panel. New interaction test **Internal/Interactions/SiteNav → mobile menu trigger names its state and controls the sheet**.

### Consumer actions

None.

## 0.4.28

**AlertDialog takes a body, Input takes a rich label, and dialogs get a roomier edge.**

- **InlinePill** (new): a pill that sits inside running text and scales with it (em-sized), with an optional picture on its left held in the pill's padding so it never parts from its word. `useInlinePillsPopIn()` pops the pictures in one after another when the text scrolls into view, on the WMDS motion tokens; nothing under reduced motion. Not a control: `Chip` and `Badge` stay UI-sized. Story **Components/InlinePill**, with a 390px long-word test.
- **AlertDialog** `children` (new) — content between the description and the actions, such as a typed-confirmation **Input**. It renders outside the description `<p>`, so `aria-describedby` still names the description alone. Cancel still takes initial focus. Without `children` the markup is unchanged.
- **Input** `label` is now `ReactNode` (was `string`), so a label can read "Type **@handle** to confirm". The `<label htmlFor>` association is unchanged, and the whole label is the field's accessible name. A string label behaves as before.
- **Pattern — alert dialog (typed confirmation delete)** is new on **Components/Dialog**: Delete stays off until the typed value matches the handle (a leading `@`, case, and surrounding spaces are ignored), and the field clears on reopen. **Pattern — rich label** is new on **Components/Input**.
- New interaction test **Internal/Interactions/Overlay → AlertDialog — typed confirmation**.
- **Dialog** and **AlertDialog** edge inset is **24px** on every side, phones included (was 16px): header, body, and footer share the same horizontal inset, and the panel's top and bottom are 24px. A pill action now clears the 16px panel radius instead of sitting in the corner. **Sheet**, **Panel**, and **Card** keep their 16px layout. `dialogStyles` adds `dialogPanelInsetXClasses`, `dialogHeaderInsetTopClasses`, `dialogFooterInsetBottomClasses`.
- **Dialog**, **Sheet**, and **IntakeModal** scroll lock no longer leaves a pale strip at the trailing edge on platforms with classic scrollbars: `html { scrollbar-gutter: stable }` kept that strip after the body stopped scrolling, and the fixed scrim cannot paint into it. While a modal is open the gutter is released and the body takes its width as `padding-right`, so the page behind does not move and the scrim reaches the edge.
- **Loading keeps keyboard focus.** **Button** `status="loading"` (and `"error"` with `disableOnError`), **IconButton** `loading`, **Checkbox** `loading`, and **Switch** `loading` set `aria-disabled` and ignore presses instead of setting native `disabled`, which dropped focus to `<body>` mid-submit. `disabled` still sets native `disabled`. **FilterPanel** Clear all moves focus to the first group (rail) or the results button (Sheet) as it disables itself. New interaction test **Internal/Interactions/Button → a loading button keeps keyboard focus and ignores presses**.
- **Field** `description` now reaches the control: Field appends its description id to the single child's `aria-describedby` (keeping the child's own ids) instead of setting it on the wrapper `<div>`, where screen readers ignored it. A multi-control Field keeps it on its `role="group"`. **Select** takes `aria-describedby` (new) and joins it with its own `description`. New interaction test **Internal/Interactions/Form controls → Field — description describes the control**.
- **AlertDialog** (and **Dialog** with `dismissOnBackdrop={false}`): a press on the scrim no longer moves focus to `<body>`, where the next Tab left the dialog. The interaction test **AlertDialog — confirm and cancel** now presses the scrim and checks focus stays inside.
- **AppShell** has a skip link (new): the first Tab shows "Skip to content" over the top-start corner, and Enter moves focus to `<main>` without changing the URL. `labels.skipToContent` (new) words it. New interaction test **Internal/Interactions/AppShell → the first Tab reaches a skip link that moves focus to the page**.
- **SiteNav**: while the compact bar is pinned (`placement="fixed"` or a `scrollContainer`), the page (or that container) gets `scroll-padding-top` of `--site-nav-height` plus 16px, so an element focused with Tab scrolls into view below the bar instead of under it. The previous value comes back when the bar unpins or unmounts. New interaction test **Internal/Interactions/SiteNav → pinned compact bar keeps focused elements out from under it**.
- **Dialog**, **Sheet**, **IntakeModal**, and **Panel** share one open/close lifecycle (`useOverlayLifecycle` in `lib/dialogOverlay`, internal). What changes for users:
  - **Escape closes only the topmost overlay**, so an AlertDialog over a Sheet no longer closes both. An Escape that a control inside already handled (`defaultPrevented`) is left alone.
  - **Dialog** and **IntakeModal** make the page behind inert, as **Sheet** already did, so a screen reader's virtual cursor stays in the modal.
  - **Panel** moves focus into itself on open (its first control).
  - On close, focus returns to the opener only if it is still in the page and focus has not moved on elsewhere; otherwise it goes to `<main>`. This was Sheet-only before.
  - Stacked modals share one scroll lock, so the page scrolls again however they close (closing them out of order used to leave it locked).
  - New interaction tests in **Internal/Interactions/Overlay lifecycle** cover the shared lifecycle and each of the four overlays.
  - **IntakeModal** `dismissOnEscape` (new, default `true`): set `false` so Escape cannot drop typed answers.
- **Menus share one behaviour** (`useDropdownMenu`, internal, in the Dropdown folder). **Select**, **MoreMenu**, and **Breadcrumb**'s "…" menu:
  - **Escape** closes only the menu and returns focus to its trigger, so a menu inside a **Dialog** or **Sheet** no longer closes the overlay too. An Escape during IME composition is ignored by menus and overlays.
  - **Tab** closes the menu. A press outside closes it (`pointerdown`, so touch works too). Scroll and resize keep it attached to its trigger.
  - **Keyboard:** ArrowDown/ArrowUp, Home/End, and type-ahead; disabled rows are skipped.
  - **Screen readers hear the active row.** **Select**'s trigger is a select-only `combobox` naming the active option with `aria-activedescendant`. **MoreMenu** and Breadcrumb move real focus onto the rows; Space chooses a row like Enter does.
  - **Tab** and **SiteNav** More menus use it too, through one overflow module (`useOverflowMenu`) that owns measuring, the fit, and the More menu. SiteNav no longer reaches into Tab. More menus now follow their trigger on scroll instead of closing, and stop listening for Escape on the whole page.
  - **SiteNav** More rows are real links (`<a href>`), so Cmd-click and middle-click open a new tab.
  - **Tab**: More now sits beside the `tablist` instead of inside it (a `tablist` may only own tabs), which clears the accessibility violations its overflow stories were waiving.
  - New interaction tests in **Internal/Interactions/Menus** cover the shared behaviour and all five menus, including a Select and a MoreMenu inside a **Dialog** and a Breadcrumb inside a **Sheet**, where Escape closes the menu and leaves the overlay open.
  - **Dropdown.Item** forwards its ref. A row that is both active and selected now shows the active fill, so focus is visible on it.
- **Theme** sets `color-scheme` (new): `light` on `:root` and `dark` under `[data-theme="dark"]`, so native scrollbars, form controls, and autofill follow the theme instead of staying light in dark mode.
- **`docs/exports.json`** now lists all 41 lib helpers `src/index.ts` exports (was 12). Nothing was added to or removed from the package. `npm run validate:manifest` now also fails when `src/index.ts` exports a lib helper the manifest does not list.

- **Brand kit (new).** A client's brand is now a short `brand.css` of allow-listed knobs (**CONSUMING.md → Brand kit**):
  - **Type:** `--font-display` (every `type-display-*` step; unset follows `--font-family-heading`), `--font-display-weight`, `--font-display-tracking`, `--font-display-case`, and a `--font-serif` slot. `--font-family-heading` is now allow-listed too. With none set, type renders as before.
  - **New display steps:** `type-display-hero` (fluid to 16vw, `--text-display-hero-size` knob) and `type-display-xl` (44px → 136px), both with tight leading and safe word breaks on phones.
  - **Section colours:** `--color-brand-surface` / `--color-on-brand-surface` (default: the navy) and `--color-field` / `--color-on-field` (default: the primary), each with an optional `-muted` step.
  - **Band (new component):** `tone` `default` / `inverse` / `field` sets `data-tone`, which remaps surface, text, border, fill and focus roles so every component inside re-skins. It holds its own `grid-page`; inside a `grid-page` it bleeds to the viewport edges (no horizontal scrollbar) and keeps the page's columns. `spacing` `md` / `lg` / `none`. New stories **Components/Band → Pattern — page in bands** and **Foundations/Brand kit → Theme a client** (the offer-sheet values with a contrast table); new interaction tests **Internal/Interactions/Band**.
  - **wmds-check** `brand-contrast` (new, error): fails an on-colour or muted step under 4.5:1 on its colour, for primary, brand surface and field, when both are hex in the same CSS rule. It now reads the app's `.css` files.
  - **TextSequence** word masks reach 0.08em above and to the sides of each word, so tall caps on tight display leading and outline strokes aren't clipped. Layout is unchanged.
- **Design knobs for shape (new).** `--radius-control` (default pill) and `--radius-surface` (default 16px) reshape every control and surface. Set them on `:root`, or on a wrapper with Tailwind (`[--radius-control:4px]`), for rectangular buttons, inputs, selects, chips, badges and tabs, and squarer cards and menus. Avatars, dots, spinners, radios, switches and progress bars stay round. Defaults are unchanged: every component renders as before. **CONSUMING.md → Design knobs**; new story **Foundations/Shape → Design knobs — rectangular controls**; new interaction test **Internal/Interactions/Shape**.

### Consumer actions

None. To ask for a typed confirmation, pass an **Input** as `children` of **AlertDialog** and set `confirmDisabled` until the value matches. Copy **Components/Dialog → Pattern — alert dialog (typed confirmation delete)**. A **Dialog** or **AlertDialog** is 16px wider on each side's content inset and 16px taller (8px top, 8px bottom); check the narrowest phone width. No `className` change is needed. `npx wmds-check` now reads your `.css` files: if `brand-contrast` fails on an existing `--color-on-primary`, pick an ink that clears 4.5:1 (or mark a deliberate exception with `/* wmds-check-ignore brand-contrast <reason> */` on the line above). To carry a client's type and section colours, see **CONSUMING.md → Brand kit** and replace hand-rolled section colours with **Band** `tone`.

## 0.4.27

**An opt-in counter for the Carousel.**

- **Carousel** `counter` (new, default `false`) — a visible "1 of 6" under the row on `type-supporting`, `text-muted`, tabular figures; announced politely (`aria-live="polite"`) as the item the row rests on changes; hidden (keeping its space) while every item fits. `labels.counter(position, count)` words it.
- **Carousel** `onIndexChange(index, count)` (new) — 0-based; fires once the row has been still for a moment and the item it rests on has changed. At the end of the row the index is the last item.
- **Carousel** `activeIndex` (new) — controlled: the row moves to that item (0-based) when it changes; the first value is applied without a glide.
- With none of the new props, the markup and behavior are unchanged.
- Stories: **Carousel → Review — 390 counter** and **Reference — count outside the row**. See the ADR-0043 addendum.

### Consumer actions

None. To show the count, pass `counter`; to show it elsewhere, pass `onIndexChange`. No **Pattern — …** Show code changed.

## 0.4.26

**A side sheet with header actions, a phone layout, and URL state.**

- **Sheet** `Sheet.Content` `headerActions` (new) — controls before the close (**IconButton** `size="sm"`: previous / next, share).
- **Sheet** `side="end"` is **full-screen below `md`** (no inset, no radius; header and footer pinned, body scrolls, footer clears the home indicator). From `md` it is a rail over a lighter scrim (`bg-overlay/50`). The page behind is `inert` while open; closing a deep-linked sheet moves focus to `main`; reduced motion fades instead of sliding.
- **`useSheetParam(kind, { initialUrl? })`**, **`readSheetParam(url)`**, **`withSheetParam(url, id | null, kind)`** (new) — keep a sheet in `?sheet=<kind>&id=<id>` with the History API, no router. Back closes; a deep link opens on first render; `initialUrl` serves the open sheet from the server.
- New patterns: **Components/Sheet → Pattern — side sheet**, **Pattern — side sheet header actions**, **Pattern — side sheet URL deep link**; **Components/Table → Pattern — approvals with sheet**.
- See ADR-0049.

### Consumer actions

None required. Every `side="end"` **Sheet**, including **SiteNav**'s phone menu, is now full-screen below `md`; check a phone width. To keep a detail in the URL, wire `useSheetParam` as in **Pattern — side sheet URL deep link** (new patterns, nothing to re-copy).

## 0.4.24

**One focus ring on TextArea and Input.**

- **TextArea** and **Input** no longer show a second ring. The shell's ring sat 2px off the border behind a page-colored gap, so it read as a gray ring around the field's own edge. The ring now hugs the border, one `--color-focus-ring` (or status ring) token, for solo and validation shells.
- The inner field of **TextArea**, **Input**, **PromptBar** and **CopyField** drops its outline and ring with `!important`. A global `:focus-visible { outline }` rule in an app is unlayered and used to beat the component's layered `outline-none`, which painted a blue ring inside the shell.
- New **Components/TextArea → Focused** story.

### Consumer actions

None.

## 0.4.23

**The package loads under Node, and TextArea announces progress.**

- **Fixed:** importing `@thewhatmatters/wmds` in Node ESM (a node test runner, or vitest in a DOM environment) threw `SyntaxError: Named export 'Rive' not found`. `@rive-app/react-canvas` is CommonJS, and **RiveHand** imported it by name; Node only exposes `default` for a CommonJS module. **RiveHand** now reads the runtime from the namespace and falls back to `default`, so bundlers (Vite, Next) and Node both load it. The `motion` imports were not the cause. The build now imports `dist/index.js` in Node, and a unit test does the same.
- **TextArea** `liveStatus` (new) — progress text under the field, in a polite live region (`role="status"`, `aria-live="polite"`). Pass `""` when idle so the region stays mounted and "Saving…" / "Saved" are heard. It is separate from the validation `status` + `message`. `description` and `message` were already tied to the field with `aria-describedby`; tests now cover it.
- **Pattern — save status** is new on **Components/TextArea**.

### Consumer actions

None. To announce a save state, pass `liveStatus`. Copy **Components/TextArea → Pattern — save status** (`docs/patterns/components-textarea--save-status.tsx`) for a worked example.

## 0.4.22

**A pinned sidebar footer, and AppShell on the server.**

- **AppShell** `sidebarFooter` / **AppShell.SidebarFooter** (new) — pinned to the bottom of the sidebar column and the phone **Sheet**. The **NavList** scrolls on its own above it, so a theme switch stays visible at 1440x900 and on a phone. No new color, border, radius, or shadow.
- **Pattern — portal dashboard** now puts a **DisplayControls** `controls="theme"` switch in the footer.
- Documented: the phone toggle's accessible name is **"Menu"** (`labels.menu`), and the docs now say which parts render on the server, which need a `"use client"` boundary, that `displayThemeNoFlashScript` goes in `<head>`, and a Next.js App Router example (`docs/component-contracts.md → AppShell — server rendering`).
- See the ADR-0047 addendum.

### Consumer actions

None for existing shells. To pin a footer, pass `sidebarFooter`. Re-copy **Components/AppShell → Pattern — portal dashboard** (`docs/patterns/components-appshell--portal-dashboard-pattern.tsx`) to get the theme switch in the footer.

## 0.4.21

**A table.**

- **Table** (new, atom) — `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`. Semantic HTML in a focusable, horizontal-scroll `region`. No new color, radius, shadow, or variant.
- Patterns: **Components/Table → Pattern — basic table** and **Pattern — approvals queue** (Approve `primary`, Deny `outline`, an inline Confirm deny / Cancel step in the same row, then a success or failed status pill; keyboard focus follows, Escape cancels, and each button's `aria-label` carries the row name). States: deny confirm step, decided, empty, mobile 390.
- **Table** polish: headers use `ui-label` and the caption `body` (one step up), `sticky` on `TableHead` / `TableCell` pins a column to the start edge (existing `bg-body` surface), and a table with a `colgroup` lays out from its `col` widths (fixed layout) so an empty and a filled table match.
- **Pattern — approvals queue**: the row keeps one height through pending, confirm, and decided (44px decision slot); focus after a decision lands on the status pill and shows the `focus-ring` only for keyboard focus (no box after a mouse click); the Name column is sticky; a `colgroup` fixes the column widths for the filled and empty states.
- **Pattern — approvals queue** on a phone (below `sm`, 640px): each row stacks as an outlined **Card** — name, then type and waiting, then **Approve** and **Deny** each taking half the row, all visible without sideways scroll. The deny confirm stays inline (Confirm deny · Cancel in the same slot) and the 44px decision slot keeps the card one height through pending, confirm, and decided. From `sm` the table is unchanged. No new color, radius, shadow, or Button role.
- `Table` moves out of the planned list.
- See ADR-0048.

### Consumer actions

None for existing pages. If you pasted **Pattern — approvals queue** from an earlier draft, re-copy `docs/patterns/components-table--approvals.tsx` (**Pattern — approvals queue** changed: phone card layout; it now also imports `Card`). To adopt it, `import { Table } from "@thewhatmatters/wmds"` and paste a **Components/Table** pattern (`docs/patterns/components-table--basic.tsx`, `docs/patterns/components-table--approvals.tsx`).

## 0.4.20

**An app shell.**

- **AppShell** (new) — a sidebar on the page background and the page as an inset, raised surface with a title bar. It composes **NavList**, **PageHeader** `variant="app"`, **Sheet** (the sidebar below `lg`), and **Panel** (the optional aside). No new color, radius, shadow, or variant.
- `<AppShell title brand sidebar header aside>` or the slots **AppShell.Brand**, **Sidebar**, **Header**, **Aside**. A `PanelLeft` toggle collapses the sidebar, **Ctrl** / **⌘** + **B** does the same, and `useAppShell()` returns the state.
- Patterns: **Components/AppShell → Pattern — portal dashboard**. States: collapsed, aside open, phone, phone menu open.
- **PageHeader** now applies `aria-label` when `title` is also set (it used to drop it), so a page header can have a name that tells it apart from other banners.
- **Sheet**, **Panel**, **Dialog**, and **AlertDialog** headers carry `role="presentation"`, so an open overlay no longer adds a second `banner` landmark beside the page header.
- See ADR-0047.

### Consumer actions

None for existing pages. To adopt it, `import { AppShell } from "@thewhatmatters/wmds"` and paste **Components/AppShell → Pattern — portal dashboard** (`docs/patterns/components-appshell--portal-dashboard-pattern.tsx`).

## 0.4.19

**A chart beside a stat column.**

- **Pattern — revenue by line** composes **Chart.Cartesian** and a column of **Stat** inside a **Card**. No new component.
- The same pattern includes the unwired state: "Revenue by line is not wired". Do not draw a series until the source exists.

### Consumer actions

Paste **Components/Chart → Pattern — revenue by line** (`docs/patterns/components-chart--revenue-by-line.tsx`). Keep the unwired card until revenue by line is connected. Drop it once `data` is real.

## 0.4.18

**A log viewer, and a dark detail pane.**

- **LogView** (new) — line numbers, a tabular line count, **Copy**, and **Follow**. `follow` keeps the scroller on the last line. `loading` is a **Skeleton**. An empty log says "No log lines".
- **Stat** `detail` — one tabular line under the figure, for example "3 new". Hidden while `loading` or `unavailable`. Hero props (`size="lg"`, `context`, `icon`, `action`, `unavailable`) stay.
- Patterns: **Components/LogView → Pattern — log viewer**, **Pattern — detail pane** (prev/next, tags, a 2×2 stat grid, the log, on `data-theme="dark"`).

### Consumer actions

`import { LogView } from "@thewhatmatters/wmds"`. Paste **Components/LogView → Pattern — log viewer** (`docs/patterns/components-logview--log-viewer.tsx`) and **Pattern — detail pane** (`docs/patterns/components-logview--detail-pane.tsx`). Pass `detail` on **Stat** for the sub line. Existing hero stats keep `size`, `context`, `icon`, `action`, and `unavailable`.

## 0.4.17

**Card.Body can be a terminal frame.**

- **`Card.Body variant="terminal"`** is a dark embed. `data-theme="dark"` on the frame uses the existing dark tokens, so the surface stays dark in both page themes. No new color.
- `src` or `srcDoc`, `title`, `height` (`sm` | `md` | `lg` | `fill`), `readOnly` (muted **Read only** badge), `state` (`ready` | `loading` | `disconnected`).
- `bodyTerminal` is unchanged: it only densifies the shell bottom when Body has no Footer. A terminal frame sits flush to the bottom of a footerless card.
- Pattern: **Components/Card/Card → Pattern — terminal frame**.

### Consumer actions

Replace a hand-rolled iframe in **Card.Body** with `variant="terminal"`. Paste **Components/Card/Card → Pattern — terminal frame** (`docs/patterns/components-card-card--terminal-frame.tsx`). `bodyTerminal` still means footerless density — do not use it as the embed.

## 0.4.16

**DisplayControls can be a theme switch, with a no-flash snippet.**

- **DisplayControls** `controls="theme"` drops the grid button. **G** is not captured. **T** still cycles Auto → Light → Dark.
- `readDisplayTheme`, `persistDisplayTheme`, `applyDisplayTheme`, `commitDisplayTheme`, and `subscribeDisplayTheme` remember the choice under `wmds-theme` and set or clear `data-theme` on `<html>`. `light` clears the attribute. `dark` sets it. `auto` follows `prefers-color-scheme` and keeps listening until the next call. `useSyncExternalStore(subscribeDisplayTheme, readDisplayTheme, …)` reads the saved choice without a hydration mismatch.
- `displayThemeNoFlashScript` is the head snippet that reads the same key before paint. Paste it before the stylesheet.
- Pattern: **Components/DisplayControls → Pattern — theme switch**.

### Consumer actions

Paste `displayThemeNoFlashScript` in `<head>` before the stylesheet (a `<script>` whose text is that string). Render **DisplayControls** with `controls="theme"` and call `commitDisplayTheme` from `onThemeChange`. Paste **Components/DisplayControls → Pattern — theme switch** (`docs/patterns/components-displaycontrols--theme-switch.tsx`).

Existing grid + theme pages keep `controls` omitted. **Pattern — page display controls** is unchanged.

## 0.4.15

**TaskRows: a needs-you table.**

- **TaskRows** `variant="table"` (new) — columns of title, waiting, and metric. Not an accordion. `columns` is `{ id: "title" | "waiting" | "metric", header, align?, width? }`. Defaults are Item, Waiting, and Metric.
- **TaskRows.Row** (new) — `title`, `href` or `render` (a router link; `render` wins), `status` (`tone`, `label` such as "Open · 2d", `pulsing`), `waiting` (a muted **Badge** pill and a detail line), `metric` (`value` is tabular, plus `detail`).
- `source` — `ready` (default), `loading` (skeleton, `aria-busy`), `error` (the `note` in the destructive color), `unwired` (the `note` as a muted footer line, no fake metric).
- `empty` — shown when there are no rows. Defaults to "Nothing waiting".
- Below `md` the headers are visually hidden and each row is two lines: the title, then the status, the waiting detail, and the metric.
- Pattern: **Components/TaskRows → Pattern — needs you**.

### Consumer actions

None for existing **TaskRows** lists and capsules.

For a needs-you table, paste **Components/TaskRows → Pattern — needs you** (`docs/patterns/components-taskrows--needs-you-table.tsx`). Pass `source="unwired"` and `note` when a source is not connected. Do not invent a zero.

## 0.4.14

**Chart: a segmented progress ring, a tabular legend, and a SegmentedBar that renders before it is measured.**

- **Chart.SegmentedRing** (new) — radial capacity meter. `value` / `max`, `segments` (default 72), `tone`, `centerValue`, `centerLabel`, `size` (`sm` 96px, `md` 160px, `lg` 192px), `animate` (`initial` sweeps on mount, `none` holds the fill), `label`. The figure is tabular. A fixed viewBox, so the ticks are in the server HTML.
- Over capacity — a value above `max` fills every tick and shows "Over capacity". The arc does not grow past the ring.
- `unavailable` — `{ reason, label? }` empties the track and replaces the center with muted "Not connected" (or `label`) and the reason. Do not pass a zero for an unwired source.
- Reduced motion — no sweep. The server render is the settled fill, so hydration matches.
- **Chart.Legend** `variant="tabular"` (new) — one row: swatch, label, mono value, percent, delta. `config` entries take optional `value`, `percent`, and `delta` (`{ label, direction?: "up" | "down" | "flat" }`). `up` is success, `down` is destructive, `flat` is muted. The default `series` variant is unchanged.
- **Chart.SegmentedBar** — draws CSS ticks when the host width is still 0 (server HTML and the first client render). The measured SVG, including `fill="velocity"` and `fill="semantic"`, replaces them once the width is known. `animate="initial"` still springs that SVG.
- Pattern: **Components/Chart → Pattern — segmented ring**.

### Consumer actions

None for existing **Chart.Legend** rows or **Chart.SegmentedBar** props.

**Chart.SegmentedBar** now shows ticks before hydration. A client island is no longer required for the meter to appear. `animate="initial"` still springs once the bar has a width.

For a radial meter and a source breakdown, paste **Components/Chart → Pattern — segmented ring** (`docs/patterns/components-chart--segmented-ring-pattern.tsx`). Pass `unavailable={{ reason }}` when the source is unwired.

## 0.4.13

**NavList: link rows, a trailing mark, a section action, and an app sidebar.**

- **NavList** item `href` (new) — the row is an anchor, so a server-rendered app navigates without mapping `onSelect` to a router. `render={<Link href="/tasks/ikea" />}` (new) is the router link. Pass one. If both are set, `render` is used.
- `trailing` (new) — a **Status** dot or a **Badge** `status` pill at the end of the row. Counts stay tabular beside it.
- Section `action` (new) — an **IconButton** for filter or more, in the section label row.
- **Button** `layout="nav"` accepts `render`, the same way a pill does. A selected link sets `aria-current="page"`.
- Pattern: **Components/NavList → Pattern — app sidebar** — brand row, **Search**, sections, a footer slot, and below `lg` a **Sheet** `side="start"` opened from a menu **IconButton** in **PageHeader** `variant="app"`.

### Consumer actions

None for existing button rows.

To navigate from a row: pass `href` or `render`. Paste **Components/NavList → Pattern — app sidebar** (`docs/patterns/components-navlist--app-sidebar.tsx`) for the sidebar and the phone sheet.

## 0.4.12

**Badge: a status pill for run state, cadence, and freshness.**

- **Badge** `status` (new) — `active` | `idle` | `success` | `failed` | `warning`. A pill at cluster height (28px `sm`, 36px `md`) with tabular figures. `active` uses `bg-brand-tint` and `text-brand-outline` (navy `#011272` in light, the lifted navy in dark). The others use the existing muted fills. Not with `count`, `iconOnly`, or `avatar`.
- `dot` (new) — an 8px mark on a status pill. It pulses when `status` is `active`. Reduced motion holds it still. The mark is Badge's own dot, not the **Status** component.
- `icon` on a status pill leads cadence ("Every 2 days") and freshness ("Last checked 1d ago").
- Plain label badges stay on the 20 / 24px shell.
- Pattern: **Components/Badge → Pattern — status pill**.

### Consumer actions

None for existing badges.

For a routine's state: `<Badge status="active" dot>Active</Badge>`, and `<Badge status="idle" icon={<Calendar />}>Every 2 days</Badge>`. Paste **Components/Badge → Pattern — status pill** (`docs/patterns/components-badge--status-pill.tsx`).

## 0.4.11

**Stat: a hero figure with a visible "vs" line.**

- **Stat** `size="lg"` (new) — the figure is `type-display-3` with tabular numbers. The label is sentence case. `sm` and `md` are unchanged.
- `context` (new) — a visible secondary line under the figure, tabular, for "vs $14,850" or "of $1M goal". `trend.label` stays a tooltip on the badge.
- `icon` (new) — a leading Lucide glyph in a brand-tint tile (**ButtonIcon**). The glyph uses `text-brand-outline`, which is navy (`#011272`) in light and the lifted navy in dark.
- `action` (new) — label-row slot. Pass **Button** `size="sm"` ("View details").
- `unavailable` (new) — `{ reason, label? }` replaces the figure with muted "Not connected" (or `label`) and the reason. `trend` and `context` stay hidden. Do not fake a zero.
- `trend.direction` accepts `flat`, the same muted badge as `neutral`.
- `loading` still sets `aria-busy` and a **Skeleton**. `lg` adds a third bar for the context line.
- Pattern: **Components/Stat → Pattern — hero stat**.

### Consumer actions

None for existing **Stat** tiles.

For a hero KPI with a visible comparison: `size="lg"`, `context="vs $14,850"`, optional `icon` and `action`. Paste **Components/Stat → Pattern — hero stat** (`docs/patterns/components-stat--hero-stat.tsx`). When the source is unwired, pass `unavailable={{ reason }}` instead of a zero.

## 0.4.10

**CopyField: a read-only value with a Copy key button.** For copying an API key. See **ADR-0045**.

- **CopyField** (new) — a read-only monospace value and a **Button** `role="secondary"` `size="sm"` labeled "Copy key", seated at the trailing end of **PromptBar**'s pill. **Input** is `inline` `mono` (`type-code`) and truncates, so a long key does not run under the button. A click copies `value` and the label switches to "Copied" for `buttonStatusHoldMs` (2s), announced from the button's polite live region, then returns. The button is in the tab order (Enter and Space). Focusing the value selects it. If the Clipboard API is missing or blocked, the field selects the value, tries `execCommand('copy')`, and shows "Press Cmd/Ctrl+C to copy." in a polite status. The value is never logged.
- **Input** `mono` (new, optional) — the same monospace face, for a read-only key or id. Existing inputs are unchanged.
- `state` (`"copied"` | `"fallback"`) pins that appearance for a specimen. Omit it in the app.
- Patterns: **Components/CopyField → Pattern — copy key**, **Pattern — copied**, **Pattern — clipboard blocked**.
- **On a navy field** — `data-theme="dark"` does not belong on `bg-brand`. Dark surfaces are `#262626`, about 1:1 on `#011272`, so the pill and a secondary button disappear. The label and the clipboard hint inherit the section color instead of `text-fg` / `text-muted`. The pill stays a surface. **Button** `role="inverse-outline"` is the on-brand hairline (`--color-on-brand`, no new color). The filled action stays `role="inverse"`. See **ADR-0046**. Paste **Components/CopyField → Pattern — on a navy field**.

### Consumer actions

None for existing apps on a light surface.

On a brand-navy section: wrap it in `bg-brand text-on-brand`. Do not set `data-theme="dark"` on that section. Paste **Components/CopyField → Pattern — on a navy field** (`docs/patterns/components-copyfield--on-navy.tsx`): `<CopyField label="API key" value={apiKey} />`, **Button** `role="inverse"` for the filled action, `role="inverse-outline"` for the hairline. Do not log the key, and do not pass `state`.

To copy an API key on a light surface: `import { CopyField } from "@thewhatmatters/wmds"` and render `<CopyField label="API key" value={apiKey} />`. Paste **Components/CopyField → Pattern — copy key** (`docs/patterns/components-copyfield--copy-key.tsx`). Do not log the key, and do not pass `state`.

## 0.4.9

**Fixes from the site's 0.4.8 upgrade: router links in every page pattern, a tighter tile caption, and a checker that no longer skips files.**

- **`renderLink` on the page patterns** — one prop name everywhere, for links the app's router should handle. Without it they were plain anchors that reload the page, and swapping one in the pasted markup reads as drift.
  - **Guides/Filter panel → Pattern — filtered index**: `renderLink={(post) => <Link href={post.href} />}` (new) — post titles.
  - **Guides/Post page → Pattern — post page**: `renderLink={(link) => <Link href={link.href} />}` (new) — the **Breadcrumb** and the category tags. View as Markdown and the share links stay plain anchors.
  - **Guides/Resource detail → Pattern — resource detail**: `renderLink={(item) => <Link href={item.href} />}` (new) on `ResourceDetailPage` — the **Breadcrumb**.
  - **Pattern — filtered grid** already had it, for tiles.
- **IndexList.Item** `render` (new) — `render={<Link href="/blog/post" />}` in place of `href`, the same shape as **LinkTile** and **Badge**. `href` is now optional.
- **TextLink** `render` (new) — the same, for any text link. `href` is now optional; pass one or the other.
- **`type-caption`** (new type step; `typographyClass("caption-tight")`) — `type-supporting`'s size and weight on a 16px line. For a single line directly under a label; not for wrapped text, which stays on `type-supporting`. In this release it is used on **LinkTile**'s meta line only. **Foundations → Typography** lists it.
- **LinkTile** — the title and the meta line sit as a pair: no gap between them, and the meta line is on `type-caption`. The space between the title's text and the meta's goes from about 9px to about 5px. The 12px between the image and the title and the two-line clamp are unchanged. A tile with a meta line is 6px shorter. The `loading` placeholder's bars sit in the same 20px and 16px lines, so a placeholder is exactly as tall as a loaded tile with a one-line title.
- **`wmds-check`** — finds a pasted pattern's header when a `"use client"` or `"use server"` directive (or blank lines) comes before it. It read line 1 only, so such a file was skipped silently and never checked for drift. Findings name the header's line.
- **0.4.8 Consumer actions corrected** — they said to put `"use client"` above the pattern header. The header goes first and the directive below it, as the `use-wmds` skill says. Both orders now work with `wmds-check`.
- **TileGrid docs** — the space under a masonry tile is the 2rem row gap plus less than 4px (32px to just under 36px), not "within 3px". A tile's height rounds up to the next 4px row track. The behavior has not changed.

### Consumer actions

Re-copy three patterns, then pass the app's link through `renderLink`. Do the wiring in a client component (a function cannot cross from a server component), and remove any `<Link>` added to pasted markup.

1. **Re-copy Guides/Filter panel → Pattern — filtered index** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-filter-panel--filtered-index.tsx`) over `components/blog-index.tsx`, re-apply your content, data, and handlers, and pass `renderLink={(post) => <Link href={post.href} />}` to `<FilteredIndex>`.
2. **Re-copy Guides/Post page → Pattern — post page** (`…/docs/patterns/guides-post-page--post-page.tsx`) over `components/post-page.tsx`, re-apply your content, and pass `renderLink={(link) => <Link href={link.href} />}` to `<PostPage>`.
3. **Re-copy Guides/Resource detail → Pattern — resource detail** (`…/docs/patterns/guides-resource-detail--detail.tsx`) over `components/resource-detail.tsx`, re-apply your content, and pass `renderLink={(item) => <Link href={item.href} />}` to `<ResourceDetailPage>`.
4. **Pattern headers:** the header stays on the first lines with `"use client"` below it. A file with the directive first is now checked too, so `npx wmds-check` may report drift it skipped before. Fix the drift, or re-copy.
5. **LinkTile:** nothing to do. Tiles with a meta line are 6px shorter. Update a screenshot baseline or a test that measures a tile's height. **Pattern — filtered grid** did not change; no re-copy.
6. **`type-caption`:** do not move other text to it. It is for one line under a label.
7. Other apps: none. `render` on **TextLink** and **IndexList.Item** is optional.

## 0.4.8

**A filtered grid and a resource detail for a resources page.** Three new components and two page patterns: a tile that is one link, a grid that packs tiles in reading order, the filter panel as a component, and a resource's detail as a dialog over the grid or as its own page. The WhatMatters Resources page is the first use. See **ADR-0044**.

- **LinkTile** (new) — a resource tile that is one link: `media` (an image with its `width` and `height`), `title`, a `meta` line such as the domain, an optional `tag` (a **Badge** over the image) and `source` mark (**Avatar** `xsm` or a favicon, before the title). One hit area and one focus ring; nothing interactive goes inside. `external` opens a new tab the way **Button** and **TextLink** do; `render={<Link href />}` makes it a router link. The image keeps its own ratio by default; `ratio` fixes it. `loading` is a **Skeleton** placeholder. A hairline inside the frame keeps an edge on light images in light mode and dark images in dark mode. Screen readers hear the title, the meta, the tag, then "opens in a new tab".
- **TileGrid** (new) with **TileGrid.Item** — `layout` `masonry` (default) or `uniform`; `columns` as one number or `{ base, sm, md, lg, xl }` (default 1, 2 from `sm`, 3 from `lg`); `empty`; `busy`. Reading order and tab order are the order of the items in both layouts: masonry puts each next item in the shortest column, so the order runs across and then down. When the items change, the tiles that stay move to their places and the others fade; reduced motion changes at once.
- **FilterPanel** (new) with **FilterPanel.Rail**, **.Trigger**, and **.Sheet** — the filter rail, its phone button, and its bottom Sheet as one component, so a page no longer pastes them. With it: `useFilterSelection`, `matchesFilterSelection`, `countFilterOptions`, `filterSelectionCount`, and the types `FilterSelection`, `FilterFacets`, `FilterPanelGroup`, `FilterPanelOption`.
- New **Guides/Filter panel → Pattern — filtered grid** — the filtered index page with **SectionCaption** over a **TileGrid** of **LinkTile** in the main column. A tile goes to the resource's route in the app (`item.href`), not out of the site; `item.external` is there for an app that links straight out. Props: `title`, `caption`, `items`, `groups`, `layout`, `columns`, `loading`, `defaultSelection`, `selection` + `onSelectionChange`, `renderLink` (the router's link for a tile), `renderImage` (the app's image component), `overlay`.
- New **Guides/Resource detail → Pattern — resource detail** — one module with both forms. `ResourceDetailDialog` opens over the grid (dimmed, not scrolling): the media as large as the window allows beside an info column — category eyebrow, title, the curator's note, the date added, and a **DescriptionList** (Category, Tags, Source, and the app's `rows`) — with the position, previous and next, and a close in the header, and a primary **Button** `external` to visit the resource pinned in the footer. Left and Right move between resources, Escape closes, and focus returns to the tile. On phones it is the whole screen, media first. `ResourceDetailPage` is the same content on the page grid under a **Breadcrumb**. Media is one image or one `video` with controls. The item is `{ id, title, image, video?: { src, poster, captions? }, category, tags?, meta?, note, added, addedLabel, visitHref, rows? }`.
- **Dialog.Content** `size="full"` (new) — the window less a margin, up to 90rem × 60rem, and the whole screen on phones. `headerEnd` (new) — actions before the close. `aria-labelledby` (new) — names the dialog from a heading in its body when there is no `title`.
- **Guides/Filter panel → Pattern — filtered index** now uses **FilterPanel** and the helpers. It looks and behaves the same and is about 90 lines shorter. `FilterGroupDef` is now `FilterPanelGroup` from the package; `FilterSelection` is imported from the package too.
- **Guides/Post page → Pattern — post page**: `metadataStack` (new, `"before"` | `"after"`, **default `"after"`**) — where the metadata panel sits below `lg`, where the page is one column. The article now comes first, with the date and the reading time in a mono line under the title (hidden from `lg`, where the panel is beside the article). It is also the panel's place in the markup: with `metadataSide="end"` the `aside` follows the article at every width and no order utility is used. From `lg` nothing changes. `metadataStack="before"` is the old stacking. See the amendment to **ADR-0041**.
- **`overlay`** (new prop) on **Pattern — filtered index**, **Pattern — filtered grid**, and **Guides/Post page → Pattern — post page** — page-level children such as **GridOverlay**, rendered first inside the page grid. Passing a prop leaves the pasted markup unchanged, so `wmds-check` no longer reports drift for an overlay.
- **Decisions taken** (the requests left them open): **LinkTile** is its own component, not a **Card** option. The detail over the grid is a **Dialog**, not a **Sheet** or a **Panel**. The detail item adds `category`, `tags`, `addedLabel`, and `video.captions` to the shape asked for. No view counts and no save control. No sort, no search field in the rail, no paging or Load more, and no save button in this version — the grid shows every item in the order it is given. A video in the tile is out of scope; `media` is one image.
- **Known limit:** a masonry grid packs after it measures its tiles. A server-rendered page shows aligned rows first and the tiles close up once at hydration, on grids of two or more columns (phones, at one column, do not move). That move is instant — no tile slides or fades; the reflow animation is for a change in the items only. Nothing moves as images load. The space under a tile is the row gap within 3px. **`layout="uniform"` has no such move**: it is CSS alone, so the server's markup is the final layout.

### Consumer actions

1. **WhatMatters site, Resources page: use the new grid.** Copy **Guides/Filter panel → Pattern — filtered grid** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-filter-panel--filtered-grid.tsx`) into `components/resource-grid.tsx`, keep its header comment as the first lines, and add `"use client"` below it. Each item is `{ id, title, href, image: { src, alt, width, height }, meta?, tag?, facets }` with `href: "/resources/<slug>"`; give every image its real `width` and `height`. Delete the hand-built list in `app/resources/page.tsx` and its classes.
2. **Wire the grid in one small client file** (functions cannot cross from a server component): `components/resources.tsx` with `"use client"` renders `<FilteredGrid title="Resources" caption="Library" items={items} groups={groups} renderLink={(item) => <Link href={item.href} scroll={false} />} renderImage={(image) => <Image {...image} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" />} overlay={<SiteGridOverlay />} />`. `app/resources/page.tsx` loads the items and renders it. Change `sizes` if you change `columns`; allow the image hosts in `next.config.ts`. Do not edit the pasted file for any of this.
3. **Add the detail.** Copy **Guides/Resource detail → Pattern — resource detail** (`…/docs/patterns/guides-resource-detail--detail.tsx`) into `components/resource-detail.tsx`, keep its header comment as the first lines, and add `"use client"` below it. Each resource needs `{ id, title, image, video?: { src, poster, captions? }, category, tags?, meta?, note, added, addedLabel, visitHref, rows? }`.
4. **Pick the form by route.**
   - The page: `app/resources/[slug]/page.tsx` renders `<ResourceDetailPage item={…} breadcrumb={[{ label: "Home", href: "/" }, { label: "Resources", href: "/resources" }, { label: item.title }]} overlay={<SiteGridOverlay />} />`. Delete `app/resources/[category]`: the categories become a filter group on the grid. No redirects.
   - The dialog: a parallel slot with an intercepting route (`app/resources/@detail/(.)[slug]/page.tsx`, a `default.tsx` that returns `null`, and `{detail}` in `app/resources/layout.tsx`) renders a client component with `<ResourceDetailDialog item={…} open onClose={() => router.back()} onPrevious={previous ? () => router.replace("/resources/" + previous.slug, { scroll: false }) : undefined} onNext={…} position={"3 of 9"} />`. Leave `onPrevious` out on the first resource and `onNext` out on the last.
   - Opening `/resources/<slug>` directly, or from a shared link, shows the page; a tile click shows the dialog over the grid.
5. **WhatMatters site, blog index: re-copy Guides/Filter panel → Pattern — filtered index** (`…/docs/patterns/guides-filter-panel--filtered-index.tsx`) over `components/blog-index.tsx` and re-apply only your content, data, and handlers. Then remove `<SiteGridOverlay />` from the markup and pass it as `overlay={<SiteGridOverlay />}` where the page renders `<FilteredIndex>`. If the page imports `FilterGroupDef` from that file, import `FilterPanelGroup` from `@thewhatmatters/wmds` instead (same shape).
6. **WhatMatters site, post page: re-copy Guides/Post page → Pattern — post page** (`…/docs/patterns/guides-post-page--post-page.tsx`) over `components/post-page.tsx`, re-apply your content, and move `<SiteGridOverlay />` to `overlay={<SiteGridOverlay />}`. Keep `metadataSide="end"` and `metadataColumns={3}`: with them the panel now stacks after the article below `lg`, the date and reading time sit under the title there, and the `aside` follows the article in the markup. No other prop and no class edit is needed; `metadataStack="after"` is the default. Update any test that expects the panel before the article in the DOM or above it on a phone.
7. **Check:** `npx wmds-check` reports no `pattern-drift` for the four pasted files. Any `data-*` attributes the site adds to pasted elements are not drift and can stay.
8. **If the one move at hydration is not acceptable** on the Resources page, pass `layout="uniform"` to `<FilteredGrid>`: every image is cropped to 4:3 and nothing moves.
9. **Tests:** on a server-rendered grid of two or more columns, wait for `ul[data-packed]` before asserting tile positions or taking a screenshot. The detail dialog fades in over about 0.4s; wait for it before an accessibility or visual check.
10. Other apps: an app that pasted **Pattern — post page** and re-copies it gets the panel after the article below `lg`; pass `metadataStack="before"` to keep it above. Everything else here is new; `Dialog` `size`, `headerEnd`, and `aria-labelledby` are optional.

## 0.4.7

**Carousel: a row of items with a progress scrubber.** New component, built on the open `motion` package. The WhatMatters About page is the first use. See **ADR-0043**.

- **Carousel** (new) with **Carousel.Item** — a horizontal row the visitor drags, scrolls (touch, trackpad, shift-wheel), or steps through with the keyboard. A mouse drag glides on and stops softly at each end; the row does not loop. Name it with `aria-label` or `aria-labelledby` (one is required).
  - `itemWidth` — a percentage of the row, one number or `{ base, sm, md, lg }`. Default `{ base: 80, sm: 55, lg: 40 }`, so the next item always shows. The gap is the grid gutter.
  - `snap` (default on) rests the row on an item's leading edge. `bleed` runs it to the page edges while items start on the grid. `fade` (default on) fades clipped items the way `scroll-fade-x` does.
  - `progress` — the scrubber under the row: `center` (default) or `start` for a shorter track (full width on phones), `full`, or `none`. The filled part's place is the row's progress and its width the share of the row in view. Drag it, or press the track. It hides itself, keeping its space, while every item fits.
- **Decisions taken** (the request left them open): one component with the scrubber as a prop, not a separate part; the scrubber is hidden from assistive tech and is not a tab stop — the row takes Left, Right, Home, and End, and each item says its place ("2 of 4"); no previous and next buttons in this version.
- **Also:** a drag never clicks a link inside an item, and images are not picked up by the browser's own drag. Reduced motion moves the row at once, with no glide. Right-to-left flips the direction and the arrow keys. On the server and the first paint the row is at its start with the scrubber at zero; it measures again on resize and when an image loads.
- New **Components/Carousel → Pattern — image carousel**: rounded outlined **Card** tiles with an image in the body.

### Consumer actions

1. **WhatMatters site, About page: replace the hand-built image strip.** Copy **Components/Carousel → Pattern — image carousel** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-carousel--image-carousel.tsx`) into `components/image-carousel.tsx`, keep its header comment, and render `<ImageCarousel label="Selected work" images={…} />` where the strip is. Delete the scroll-snap list and its classes (`scroll-fade-x`, `snap-x`, `overflow-x-auto`, the per-image **Card** markup) — the pattern has the cards.
2. **Name the row once.** If a heading already sits over the strip, give the heading an `id` and pass `aria-labelledby` in place of `aria-label` (change the pattern's one prop). Do not also put that `aria-labelledby` on a `section` around it: two landmarks with one name fail the accessibility check.
3. **`next/image` is fine.** To use it, swap the pattern's `<img>` for `<Image>` with the same `className`, a `width` and `height` (or `fill` inside a sized box), and `sizes="(min-width: 1024px) 40vw, (min-width: 640px) 55vw, 80vw"` to match the default `itemWidth`. Change `sizes` if you change `itemWidth`.
4. **Page layout.** Place it on the grid like any other block: `className="col-span-full"` inside a `band`. Add `bleed` if the row should run to the page edges. The scrubber's hit area is 44px tall, so drop any margin the old strip had under it.
5. Other apps: none. Everything here is new.

## 0.4.6

**TextArea shows one focus ring.** A focused **TextArea** drew two: the ring on its shell, and the browser's own outline on the field inside it.

- **TextArea** — the field inside the shell drops its outline, so the shell's ring is the only focus indicator. This was visible on every **TextArea** without a status message, including Project details in **IntakeForm** and the Start a project gate. **PromptBar** and a **TextArea** with a `message` were already correct.

### Consumer actions

None. If an app added its own outline reset for this, remove it.

## 0.4.5

**The Start a project form is shorter and set into the conversation.** **IntakeForm** can leave out its optional fields, **Pattern — start a project gate** uses the short form, and **ChatDock.Gate** reads as embedded in the chat. See the amendments to **ADR-0038** and **ADR-0039**.

- **IntakeForm** `company` and `link` (new, both default `true`) — `false` leaves the field out; the form closes up with no gap. A left-out field keeps its value in `IntakeAboutValues` (empty), so `isIntakeAboutValid` and the app's submit code don't change. New **Components/IntakeForm → Pattern — short form**.
- **Components/ChatDock → Pattern — start a project gate** — step 3 is the short form: name, email, and project details (`company={false}` `link={false}`), two rows shorter. Drop those two props to ask for a company and a link again.
- **ChatDock.Gate** — set into the conversation as a well: a hairline border at the card body radius, the page floor inside, and an inset shade under its top edge. Before, it was flat under a hairline. At 1280×900, step 1 still shows all seven services with the reply above it.
- **`--shadow-inset-well`** (new token, `shadow-inset-well`) — a well set into a surface: an inset shade under its top edge (light and dark values). **Foundations → Shadows** lists it.

### Consumer actions

1. **WhatMatters site: re-copy Components/ChatDock → Pattern — start a project gate** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-start-project-gate.tsx`) over `components/start-project-gate.tsx` and re-apply only your services, budgets, step copy, and calendar. The change is step 3: `<IntakeForm values={about} onChange={setAbout} company={false} link={false} />`. If you'd rather not re-copy, add those two props by hand. Your `onSubmit` and its server code need no change: `company` and `url` arrive empty.
2. **The gate's new look: nothing to do.** It comes with the upgrade.
3. Other apps: none. `company`, `link`, and `shadow-inset-well` are new and optional.

## 0.4.4

**ChatDock: the Start a project form sits in the conversation.** Having seen 0.4.3 live, the form goes back inside the chat window instead of replacing it — as a component in the conversation, without the 0.4.2 problems (no card inside a card, one header and one close, no gap above the form, no cap that clips the step). See the second 2026-10-05 amendment to **ADR-0039**.

- **ChatDock `gate`** — the form is the last item in the conversation, under the latest message, where a reply would go. The window keeps its header and its close. The composer stays in place but is off, with the placeholder "Finish or cancel the form to keep chatting" (new label `gatePlaceholder`); suggestion rows, follow-ups, and the rows under replies (Copy, thumbs, score) step aside until the form goes. The disclaimer stays.
- **The window stays non-modal.** No scrim; the page behind stays usable, and focus is not held in the window.
- **The step is never clipped.** The form never scrolls on its own. From `md` the window grows to fit the conversation and the form — up to the viewport less 7rem — and eases back after; at 1280×900, step 1 shows all seven services with the reply above it. Past that the conversation scrolls, and each step is brought into view: the whole form when it fits, else its top.
- **`gateSubtitle`** (new) — the window's subtitle while a gate is up, for example "Start a project". Without it the subtitle is hidden while the gate is up.
- **ChatDock.Gate** — flat on the window surface under a hairline, and as wide as the conversation's turns. Its header is the step's title (now an `h3`), subtitle, previous, "2 of 4", and next; it has **no close of its own** — the window's close and Escape fold the window and keep the form, and Cancel leaves it. `pending` and `error` are unchanged. `labels.close` is unused and deprecated.
- **Unchanged from 0.4.3:** closing the window keeps the form and its answers, and reopening brings it back at the same step; `onSubmit` returns a promise, with "Sending…", the error, and Try again; the Toaster and reduced-motion hydration fixes, the post page and filtered index options, and the `wmds-check` changes.
- **Components/ChatDock → Pattern — chat dock** passes `gateSubtitle="Start a project"`. **Pattern — start a project gate**: only its `close` description changed. New stories: **Start a project — after a long conversation** at 1280 and 390; the step stories now show the reply above the form.
- **Fix:** the conversation stays at its end while the window changes size, so the confirmation a finished form leaves is in view.

### Consumer actions

1. **WhatMatters site: re-copy Components/ChatDock → Pattern — chat dock** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-chat-dock.tsx`) over your ask component, and re-apply only your content, data, and handlers. It adds `gateSubtitle="Start a project"` to **ChatDock**. If you'd rather not re-copy, add that one prop by hand.
2. **WhatMatters site: re-copy Components/ChatDock → Pattern — start a project gate** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-start-project-gate.tsx`) over `components/start-project-gate.tsx` and re-apply only your services, budgets, step copy, and calendar. Only a comment changed, so `npx wmds-check` reports nothing either way; re-copy to keep the header at 0.4.4.
3. **The form in the conversation: nothing else to do.** It comes with the upgrade, and your `onSubmit`, `renderCalendar`, and the 0.4.3 wiring stay as they are. Check your tests:
   - The page is no longer blocked while the form is up: a test that closed the window before clicking the page no longer needs to.
   - The form has no close: a test that pressed the gate's close should press the window's (**Close chat**) or Escape — both still keep the form — or **Cancel** to leave it.
   - The composer is disabled while the form is up, not hidden: a test that expected no textbox should expect a disabled one.
   - The step's title is an `h3`.
4. Other apps: step 3 only, if they render a ChatDock `gate`. `gateSubtitle` is optional.

## 0.4.3

**ChatDock: the gate takes over the window.** Start a project no longer sits as a card inside the chat. While a `gate` is up the window is the form: one header, the step, and the footer on the window's bottom edge, and the window is modal. Also: two hydration fixes, a promise-based send for the gate pattern, options for the post page and filtered index patterns, and fewer false positives in `wmds-check`. See the amendments to **ADR-0039**, **ADR-0040**, and **ADR-0041**.

- **ChatDock `gate`** — fills the window. The window's header, the conversation, the composer, the suggestion rows, the follow-ups, and the disclaimer fade out and wait behind it; finishing or cancelling brings them back as they were. The cap that kept the latest reply in view is gone: the step body takes the window's height and scrolls, and the footer sits on the window's bottom edge (above the home indicator on phones). While the gate is up the fixed window is modal: a scrim covers the page and **SiteNav**, the page is inert and does not scroll, and Tab stays inside (`aria-modal="true"`). Inline previews are not modal.
- **One close.** The gate's header close (named "Close chat", from ChatDock's `labels.close`), Escape, and a click on the scrim fold the window and keep the gate with its progress; reopening the chat brings it back. The gate's Cancel leaves it. Before, Escape and the gate's close left the gate and the window had a second close.
- **ChatDock.Gate** — a flush shell in the window instead of a raised card; the step sits on the window surface, not an inset well. New `pending` (shows `labels.pending`, "Sending…", in a status line, disables the step controls, sets `aria-busy`) and `error` (a line over the footer, announced). The header's next control is off on the last step, so `onNext` there is the footer's primary action — "Send" or "Try again" through `continueLabel`. New label `pending`.
- **Components/ChatDock → Pattern — start a project gate** — `onSubmit` returns a promise. Booking or skipping shows "Sending…"; the confetti, the answers, and the confirmation wait for it to resolve. If it rejects, every answer stays, the gate says the send failed, and Try again sends it again. `close` is the gate's Cancel. New stories: **Start a project — send failed** at 1280 and 390.
- **Fix: Toaster hydration.** **Toaster** rendered its list in the browser and nothing on the server, so a layout that held it failed hydration on every page. It now renders nothing on the server and in the hydration render, and mounts its list right after.
- **Fix: ChatDock hydration under reduced motion.** The closed window's inline style differed between the server and a browser that prefers reduced motion. ChatDock now reads reduced motion as off on the server and in the hydration render, and switches right after, while the window is hidden.
- **Guides/Post page → Pattern — post page** — `metadataSide` (`"start"`, default, or `"end"`) and `metadataColumns` (`4`, default, or `3`; the article takes the rest) place the metadata panel from `lg`. Below `lg` it stacks above the article either way. New story **Metadata on the right**.
- **Guides/Filter panel → Pattern — filtered index** — a post's `facets` take one option or a list per group (`{ topic: ["guides", "brand"] }`); within a group the options on are alternatives, and each option counts every post that has it. New `defaultSelection` (the filters on when the page opens) and `selection` + `onSelectionChange` (the app holds them). New exported types `FilterSelection` and `FilteredIndexProps`. New story **Starting selection**.
- **`wmds-check`** — `pattern-drift` compares a pasted pattern's markup and classes with the shipped file (its elements in order, its `className` and `style` values, and its `*Classes` constants), so edits to content, data, handlers, and exported names no longer warn; the warning names the first difference. `raw-color` no longer reads a character reference such as `&#039;` as a hex color.

### Consumer actions

1. **WhatMatters site: re-copy Components/ChatDock → Pattern — start a project gate** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-start-project-gate.tsx`) over `components/start-project-gate.tsx`, and re-apply only your services, budgets, step copy, and calendar. Then make `onSubmit` return the send's promise and reject when it fails — for example `onSubmit={async (intake) => { const response = await fetch("/api/intake", { method: "POST", body: JSON.stringify(intake) }); if (!response.ok) throw new Error("Intake failed"); }}`. TypeScript flags a handler that returns nothing. Remove the toast you show on a failed send; the gate shows the error and Try again.
2. **The gate taking over the window: nothing to re-copy.** It comes with the upgrade, and **Pattern — chat dock** is unchanged. While the gate is up the page behind is inert: a site test that clicks the page with the gate open must close the window first (the gate's close, Escape, or the scrim). A test that pressed Escape or the gate's close to leave the gate now finds the window folded with the gate kept; press **Cancel** to leave it.
3. **Mount `<Toaster />` directly in the layout** and remove the after-hydration workaround.
4. **WhatMatters site, post page: re-copy Guides/Post page → Pattern — post page** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-post-page--post-page.tsx`), re-apply only your content, data, and handlers, and pass `metadataSide="end"` and `metadataColumns={3}` where you render `PostPage` instead of editing the panel's classes.
5. **WhatMatters site, blog index: re-copy Guides/Filter panel → Pattern — filtered index** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-filter-panel--filtered-index.tsx`) and re-apply only your content and data. Map each post's topics to a list (`facets: { topic: post.topics }`). For the category tags that link to `/blog?topic=<id>`, read the parameter in the page and pass `defaultSelection={{ topic: [topic] }}` when it is set — or pass `selection` and `onSelectionChange` to keep the filters in the URL.
6. **`npx wmds-check --max-warnings 0`** now passes with content-only edits to pasted patterns. A remaining `pattern-drift` names the first markup or class that differs: re-copy that pattern, or use the pattern's props (steps 4 and 5) instead of editing its classes.
7. Other apps: steps 2 and 3 only, if they render a ChatDock `gate` or a **Toaster**. **ChatDock.Gate** `pending` and `error`, and the patterns' new props, are optional.

## 0.4.2

**Breadcrumb** — the path to the current page, after the shadcn/ui breadcrumb: links from the root, a separator between them, the current page last, and a long path folded into a "…" menu of links. See **ADR-0042**.

- **Breadcrumb** (new) — pass `items` (`{ label, href }`; the last item, without `href`, is the current page). Above `maxItems` (default 4) the first item and the last two stay and the middle folds into a "…" control; it opens a menu of the hidden links, with focus on the first, arrow keys between them, and Escape back to the control. Long labels truncate. `separator`: `chevron` (default) or `slash`. `variant`: `sans` (default) or `mono` (eyebrow caps). `renderLink` routes every link through your router (`(item) => <Link href={item.href} />`). New **Pattern — path**, **Pattern — long path**, **Pattern — router links**, and **Pattern — editorial**.
- **Dropdown.Item** `render` — compose a row onto another element, such as `render={<a href />}` for a menu of links.
- **Guides/Post page → Pattern — post page** — a mono, slash-separated **Breadcrumb** above the title. `PostPageData` gains `breadcrumb`.

### Consumer actions

1. **WhatMatters site, post page: re-copy Guides/Post page → Pattern — post page** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-post-page--post-page.tsx`) and re-apply only your content, data, and handlers. Pass `breadcrumb` in `PostPageData`, ending with the post — for example `[{ label: "Home", href: "/" }, { label: "Blog", href: "/blog" }, { label: post.title }]`, with the post's category between Blog and the title if you link categories. To route crumbs through Next, pass `renderLink={(item) => <Link href={item.href} />}` on the pattern's **Breadcrumb**.
2. **WhatMatters site, other deep pages** (a resource category, a case study): add `<Breadcrumb items={…} />` above the page title — `variant="mono" separator="slash"` on editorial pages, to match the post page.
3. Other apps: none. **Breadcrumb** and **Dropdown.Item** `render` are new and optional.

## 0.4.1

**ChatDock:** follow-ups in the open window, actions and a match score under each reply, a Start a project gate in the composer's place, the visitor's messages on a brand tint, and a new open and close transition.

- **`followUps`** — predefined next questions for the latest reply, the same items as `suggestions`. They show under the reply (`followUpsPlacement="inline"`, the default; `"composer"` pins them as pills above the composer), hide while `thinking`, and disappear the moment the visitor sends. Choosing one calls `onSuggestionSelect`, then `onSend` with its `prompt`. A follow-up's `icon` is not shown: inline rows all lead with a corner-down-right arrow, and pills above the composer are text only. **Components/ChatDock → Pattern — chat dock** now keeps the follow-up state: `ask` may resolve with `string | { reply, followUps? }`.
- **Reply row** — under each finished reply: **Copy** (the message's `copyText`), thumbs up and down (shown when `onMessageFeedback` is passed, on replies that carry `feedback` — `"up" | "down" | null`, `null` until the visitor votes; pressing the active thumb clears it), and a short muted note (`meta: { label, description? }`, for example "Match 99%", with `description` read to screen readers). Each part shows on its own. Where the pointer can hover, the row shows while the reply is hovered or holds focus; on touch screens it is always shown. It keeps its place either way, so the thread never moves, and it stays empty while the latest reply is still arriving (`thinking`). Buttons are 44px on phones. New labels `copy`, `copied`, `helpful`, `notHelpful`; new types `ChatDockFeedback` and `ChatDockMessageMeta`.
- **`gate`** and **ChatDock.Gate** — a multi-step form in the composer's place, with the conversation above it. Setting `gate` opens the window and moves focus into it; the composer, suggestion rows, follow-ups, and disclaimer step aside, and come back with focus when it is cleared. The two crossfade while the area eases between their heights. The gate hugs each step up to a cap that keeps the last lines of the latest reply in view, then its body scrolls. Escape belongs to the gate (it closes it); the window's close keeps the gate, with its progress, for when the window reopens. **ChatDock.Gate** (`ChatDockGate`) is the shell: the step's title and subtitle with previous, "2 of 4", next, and close; the step in a scrolling body that slides between steps; a footer with a start slot, Cancel, and Next. 44px controls on phones. New **Pattern — start a project gate**.
- **Phones:** the full-screen window and the composer stay inside the part of the screen a keyboard leaves visible. The conversation takes keyboard focus so it can be scrolled without a mouse.
- **`useKbdChoiceKeys`** takes a `scope`: digits act only while focus is inside that element. A focused checkbox or radio now takes digits too (only text entry is skipped).
- **IconButton `pressed`** — the toggle pattern: sets `aria-pressed` and, while on, shows the pressed fill and a filled glyph.
- **Open and close.** The resting bar and the window are one object: one composer serves both states and stays on screen every frame. From `md` the window is an opaque card that grows up and out of the bar from its bottom edge; the mark moves to the header, the composer keeps its width and rises only by the disclaimer line, and the header, conversation, and rows fade in after it. Closing fades them and folds the window back into the bar, and the hover pills return once it has folded. On phones the window rises from the bottom edge to full screen and falls back. Escape while opening, or a click while closing, reverses from where it is. Reduced motion crossfades the window in place.
- **PromptBar:** the `start` slot takes its content's width (an **Avatar** `size="md"` is unchanged), so a caller can fold the mark away.
- The visitor's messages sit on a light navy tint, so they read apart from the replies. New color token `--color-brand-tint` (`bg-brand-tint`): 10% navy in light, a lifted navy in dark.
- **Fix:** choosing a suggestion row in the open window (by click or Enter) moves focus to the composer. The rows leave once the first message lands, and focus used to fall to the page, so Escape no longer closed the window.

**Index pages** — what the whatmatters.so blog index placed by hand. See **ADR-0040**.

- **IndexList** (new) — editorial index rows: **IndexList.Item** with `meta` (a `<time>`), a linked `title` (`href`; a quiet **TextLink** in an `h2`, `titleAs` to change it), and an optional `preview` that an **IconButton** at the row's end expands under the title (`defaultOpen`, or `open` / `onOpenChange`). `captions={{ meta, title }}` (sentence case — the "/" marker and rule come with them) sit over the rows on the same tracks. Two tracks (7.5rem meta, then the title, with the page grid's column gap) once the list is 32rem wide — a container query — and one column below, captions hidden. `size`: `lg` (type-display-3, default), `md`, `sm`. `empty` takes the rows' place when there are none. New **Pattern — post index**.
- **Guides/Filter panel → Pattern — filtered index** (new) — the filtered index page: a "/ Filters" panel of collapsible checkbox groups with counts and Clear all beside an **IndexList**, a live count in the title and a visually hidden status line, and below `md` a Filters button (with the number of filters on) that opens the same groups in a bottom **Sheet** with Clear all and Show N posts.
- **Checkbox** and **CheckboxGroup.Item** `count` — a muted number at the row's end, styled like **NavList** counts. Screen readers hear it after the label in parentheses: "Guides (2)", or "Guides (2 posts)" with `countLabel`.
- **`type-eyebrow`** — small uppercase mono caption (`typographyClass("eyebrow")`) for editorial labels such as "/ Filters" and "/ Date". `components.md` → Theme tokens says when to use it.
- **TextLink `variant`** — `prose` (default, unchanged) or `quiet`: no underline at rest, an underline scaled to the text on hover and focus, the same focus ring, and the size and weight of the heading around it. A wrapped quiet link draws its focus ring on every line. New **Pattern — quiet title link**; new exports `textLinkVariants` and `TextLinkVariant`.
- **Accordion `flush`** (plain variant) — no horizontal inset, so labels and panels line up with the text around the accordion; the trigger's hover band reaches 8px past each edge. New **Pattern — flush**.
- **Fix:** a closed **Accordion** panel — any `.motion-collapse` with `data-visible="false"` — turns `visibility: hidden` once its fold ends, so Tab skips its controls and screen readers skip its content. It opens visible at once.

**Post pages** — what the whatmatters.so blog post page placed by hand. See **ADR-0041**.

- **DescriptionList** (new) — name-and-value rows as `dl` / `dt` / `dd`. **DescriptionList.Item** takes a `name` and a value (text, `<time>`, **Badge** tags, or **Button** actions). `layout`: `inline` (value beside the name, 2 : 3, default) or `stacked` (value under it), per list or per row. `rule`: `solid` (default), `dotted` (the quieter hairline), or `none`. `variant`: `sans` (caption name, body value) or `mono` (eyebrow name, mono caps value, tabular figures). New **Pattern — post metadata** and **Pattern — details**.
- **SectionCaption** (new) — the "/ Metadata" caption over a page column: `type-eyebrow` on an emphasized rule, the "/" marker hidden from screen readers, `as` (`h2` default, or `p`), and an `end` slot for a **Button** `size="xs"`. New **Pattern — column caption** and **Pattern — caption with an action**. **IndexList** captions and **Guides/Filter panel** use it (their rule is now the emphasized hairline).
- **Prose** (new) — long-form content from plain HTML elements: headings, paragraphs, lists, quotes, inline code, code blocks, rules, images, figures, and tables, with the spacing between them. `size="lg"` (default) sets `type-reading`; `size="md"` keeps `type-body`. `measure="reading"` (default) caps lines at 40rem. New **Pattern — article body**.
- **`type-reading`** — long-form text, 17px at a 28px line (`typographyClass("reading")`).
- **Badge** `emphasis="outline"` (hairline, transparent fill), `mono` (mono caps, as **Button** `mono`), and `render` — `render={<a href />}` makes a tag a link, with a hover underline, the focus ring, and a 44px-tall hit area. New **Pattern — outline tags**.
- **Button** `status` works with `icon`: the icon morphs into the status glyph, and the result is announced. New export `buttonStatusHoldMs` (2000) for how long a confirmation holds. New **Pattern — copy button**.
- **Button** `external` (with `render={<a href />}`): opens a new tab with a safe `rel`, adds a visually hidden "(opens in a new tab)", and shows **TextLink**'s trailing icon (`externalIcon={false}` drops it). New **Pattern — external link**.
- **Button** and **Badge** set their own text case: inside an `uppercase` parent (a mono **DescriptionList**), their labels no longer turn to capitals. `mono` still sets caps.
- **Guides/Post page → Pattern — post page** (new) — the display title, the metadata panel in 4 of 12 columns (sticky from `lg` under the pinned **SiteNav**), and the article in 8; below `lg` the panel stacks above the article.

### Consumer actions

1. **WhatMatters site: re-copy Components/ChatDock → Pattern — chat dock** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-chat-dock.tsx`) over `components/ask-whatmatters.tsx`, and re-apply only your content, data, and handlers. The pattern now holds the follow-up state, each reply's vote, and the Start a project gate's open state; `onStartProject` is gone.
2. **Paste Components/ChatDock → Pattern — start a project gate** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-start-project-gate.tsx`) as `components/start-project-gate.tsx`. Replace the services, budgets, and step copy with yours, and pass your calendar through `renderCalendar` (call `booked` when the visitor confirms a time).
3. **Wire the gate where you mount `AskWhatMatters`**, and remove the `Dialog` intake:
   - Hold `const [startProject, setStartProject] = useState<StartProjectRequest | null>(null)` and pass `startProject={startProject}` and `onStartProjectChange={setStartProject}`. Site buttons that opened the intake `Dialog` call `setStartProject({})` instead.
   - Pass `renderStartProject={(slot) => <StartProjectGate {...slot} onSubmit={sendIntake} renderCalendar={yourCalendar} />}`, where `sendIntake` posts the intake as the `Dialog` did.
   - Delete the intake `Dialog`, its open state, and its **IntakeConfirmation** step. Keep one **ConfettiProvider** at the app root; the gate fires the burst when it finishes.
4. **Return follow-ups, the score, the copy text, and Start a project requests from `ask`** for the replies that have them: resolve with `{ reply, followUps?, meta?, copyText?, startProject? }`.
   - `followUps`: one to three items, each `{ id, label, prompt? }`. Leave out `icon`; it is not shown. An item without a `prompt`, such as `{ id: "start", label: "Start a project" }`, opens the gate.
   - `startProject`: `{ services?, budget? }` with what the assistant picked up; the gate opens with them filled in.
   - `meta`: the score, for example `{ label: "Match 99%", description: "How sure the assistant is that it matched your question." }`. Your app computes it; leave it out when there is none.
   - `copyText`: what **Copy** puts on the clipboard. The pattern uses the reply text when you leave it out.
   - Replies with none of these can keep resolving with the reply string.
5. **Handle `onFeedback`** where you mount `AskWhatMatters`: `onFeedback={(reply, value) => …}`. `value` is `"up"`, `"down"`, or `null` when the visitor clears their vote; store it against `reply.id`. The prop is required, so TypeScript flags the mount until you add it.
6. **The open and close transition:** nothing to do. It comes with the upgrade.
7. **WhatMatters site, blog index: replace `components/blog-index.tsx` with Guides/Filter panel → Pattern — filtered index** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-filter-panel--filtered-index.tsx`). Map each post to `FilteredPost` (`facets: { topic: post.topic }`, `dateLabel` from your date formatter) and your topics to one `FilterGroupDef` (`{ id: "topic", label: "Topic", options }`), then render `<FilteredIndex title={copy["blog-title"]} posts={posts} groups={groups} />`. If the page already sits inside a `<main>`, change the pattern's `main` to a `div`. The pattern replaces these hand-placed parts of `components/blog-index.tsx`:
   - the rows' two-track grid (`grid-cols-[7.5rem_1fr]`, `border-b border-border py-4`) with the date and a **TextLink** title → **IndexList** + **IndexList.Item** (`meta={<time dateTime={post.date}>…</time>}`, `title`, `href`, `preview` for the description);
   - the "/ DATE" and "/ NAME" captions → **IndexList** `captions={{ meta: "Date", title: "Name" }}`;
   - the "/ FILTERS" caption built from `type-code uppercase text-muted` → **SectionCaption** with Clear all in its `end`;
   - the always-open Topic **CheckboxGroup** with the count written into each label ("Guides (2)") → an **Accordion** `variant="plain"` `flush` group of **CheckboxGroup.Item** with `count` and `countLabel`;
   - and it adds Clear all, the empty state, the announced post count, and the phone **Sheet**.
8. **If you keep your own blog index instead**, make the same swaps by hand: the row grid → **IndexList**; `type-code uppercase text-muted` captions → **SectionCaption**; `label="Guides (2)"` → `label="Guides" count={2} countLabel="2 posts"`; a large linked title → `<TextLink variant="quiet">` inside its heading. The Topic group can now collapse: closed panels leave the tab order.
9. **WhatMatters site, blog post page: paste Guides/Post page → Pattern — post page** (`node_modules/@thewhatmatters/wmds/docs/patterns/guides-post-page--post-page.tsx`) and render it from `app/blog/[slug]/page.tsx` as `<PostPage post={post}>{body}</PostPage>`, where `body` is the rendered markdown. Fill `PostPageData`: `markdown` is the post file's source, `markdownHref` your plain-markdown route, `url` the post's address. If the page already sits inside a `<main>`, change the pattern's `main` to a `div`. Then:
   - **`components/post-meta.tsx` — delete it.** Its hand-built `<dl>` (two-track `grid-cols-[2fr_3fr]` rows with `border-b border-border py-3`, `type-code text-muted uppercase` names, `type-code text-fg uppercase tabular-nums` values) is **DescriptionList** `variant="mono"` `rule="dotted"`; the author and category `Badge size="sm" emphasis="muted"` are **Badge** `emphasis="outline"` `mono`, with `render={<a href />}` on each category; the share buttons' hand-written `target`, `rel`, and visually hidden "(opens in a new tab)" are **Button** `external`.
   - **`components/copy-text-button.tsx` — delete it.** Its Copy → Check icon swap, "Copied" label, two-second timer, and `role="status"` text are **Button** `icon={<Copy />}` with `status` and `statusLabels`, held for `buttonStatusHoldMs` — the pattern's `CopyButton` (also **Components/Button/Button → Pattern — copy button**).
   - **`components/section-caption.tsx` — delete it** and import **SectionCaption** where it was used. Pass the caption in sentence case ("Metadata", not "/ METADATA"); the marker and the `border-border-emphasized` rule come with it.
   - **`components/markdown.tsx` — keep `compiler(…)`, drop the class map.** Keep the `h1` → `h2` and `a` → `MarkdownLink` (**TextLink** `external`) overrides; delete `blocksClasses`, the other class constants and overrides, and `MarkdownTable`, and return the compiled output without a wrapper `div`. The post page puts it in **Prose**; for a resource category's notes wrap it in `<Prose size="md">` (add `measure="none"` to fill the column). Long-form text moves from 14px (`type-body`) to 17px (`type-reading`).
10. **If you keep your own post page instead**, make the same swaps by hand: the `<dl>` → **DescriptionList**; muted badges → **Badge** `emphasis="outline"` `mono`; the copy swap → **Button** `icon` + `status`; hand-written new-tab links → **Button** `external`; the caption → **SectionCaption**; the markdown class map → **Prose**.
11. Other apps: none. The tint comes with the upgrade; **IconButton**'s `pressed`, **ChatDock**'s `gate`, **useKbdChoiceKeys**' `scope`, **Checkbox** `count`, **TextLink** `variant`, **Accordion** `flush`, **Badge** `emphasis="outline"` / `mono` / `render`, and **Button** `external` are optional. A **Button** or **Badge** inside an `uppercase` parent used to inherit the capitals and no longer does — set `mono` where caps were intended. If you show thumbs with `onMessageFeedback`, give each reply `feedback: null` until the visitor votes — replies without `feedback` take no vote. A test that finds content inside a closed **Accordion** panel (or any `.motion-collapse`) by role must open the panel first — closed, it is hidden.

## 0.4.0

**ChatDock** is the site assistant: a pinned composer that shows suggested questions on hover and opens into a chat window, instead of a separate ask page. **PromptBar** gains `start` and `end` slots. **Components/PromptBar → Pattern — marketing composer** is removed. See **ADR-0039**.

### Consumer actions

1. **Replace the marketing composer and the ask page with ChatDock** (the WhatMatters site). Paste **Components/ChatDock → Pattern — chat dock** (`node_modules/@thewhatmatters/wmds/docs/patterns/components-chatdock--pattern-chat-dock.tsx`), pass your assistant request as `ask` and open **IntakeModal** from `onStartProject`, and mount it once in the marketing layout. Then delete the pasted **Pattern — marketing composer** (`npx wmds-check` reports it as `pattern-removed`), the ask page component (`components/ask-what-matters.tsx`), and its `/ask` route. Redirect `/ask` to the homepage if it has inbound links.
2. **Reply content is yours to render.** `messages[].content` takes text or Markdown your app has already rendered; WMDS does not parse Markdown.
3. **No other changes.** **PromptBar**'s new `start` and `end` props are optional; existing bars render as before.

### Added

- **ChatDock** (`ChatDock`, `chatDockDefaultLabels`, `chatDockPlacements`, and the `ChatDock*` types).
- **PromptBar** `start` (brand mark) and `end` (extra inset controls before send).

### Removed

- **Components/PromptBar → Pattern — marketing composer**.

## 0.3.0

Storybook no longer mirrors product sites. The **Sites/** section (WhatMatters and PitchKit pages) is removed, and so are its `sites-…` files in `docs/patterns/`. No component, prop, token, or export changed.

### Consumer actions

1. **Pasted Sites patterns are now the app's own code.** If the app pasted any **Sites/WhatMatters/…** or **Sites/PitchKit/…** pattern (for example the ask page, the Start a project intake, or RFP submitted), keep the file and delete its three header lines (`// @thewhatmatters/wmds@…`, `// Storybook: Sites/…`, `// Show code — …`). Until then, `npx wmds-check` reports `pattern-removed` for that file.
2. **Skip the 0.2.0 steps that re-copy Sites patterns** if they are still open: the **Sites/** bullets under 0.2.0 step 9, and the re-copy in steps 11, 12, and 13. Make those changes in the app's own files instead: the Button props from step 11, starting the ask page from `q` (step 12), and the RFP `onSubmit` (step 13).
3. **Components/PromptBar → Pattern — marketing composer:** its Show code comment no longer names a site component; the code is unchanged. Re-copy it, or update the version in its header line.

## 0.2.0

First release on npm. Earlier builds were installed from git commits and all reported `0.1.0`.

### Consumer actions

1. **Move from the git pin to npm, under the new name.** The npm package is `@thewhatmatters/wmds`; git installs were named `@whatmatters/wmds`, and that npm scope belongs to another account. Uninstall `@whatmatters/wmds`, replace `@whatmatters/wmds` with `@thewhatmatters/wmds` in every import, CSS `@import`, and config file, then `npm install @thewhatmatters/wmds@^0.2.0`. The exact commands are in **CONSUMING.md → Install → Moving from a git pin**. Commit `package.json` and `package-lock.json` together.
2. **Delete `scripts/copy-wmds-fonts.mjs`** and the `package.json` script that runs it (usually `postinstall`). The fonts now ship in `dist/files` and both style entries reference them.
3. **Remove `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`** from the app's dependencies, unless the app imports them for something other than WMDS.
4. **Serve the Rive runtime from the app** (only if the app renders **RiveHand**, for example the marketing hero): copy `node_modules/@rive-app/canvas/rive.wasm` to `public/rive/rive.wasm`. Copy it again whenever `@rive-app/*` changes version. Until it is there, the runtime falls back to its CDN build and logs a warning.
5. **Copy the Rive art from the package** (same apps): `node_modules/@thewhatmatters/wmds/public/rive/interactive-icon-set.riv` to `public/rive/interactive-icon-set.riv`. Keep the CC BY 4.0 credit from `public/rive/CREDITS.md`.
6. **Install `lucide-react`** if the app does not already have it. It is a peer dependency because 24 shipped modules import it.
7. **Point the app's agents at the shipped docs:** paste the block from `node_modules/@thewhatmatters/wmds/docs/consumer-agents.md` into the app's `AGENTS.md` (or `CLAUDE.md`).
8. **Install the agent skills** (optional, recommended): `npx skills add 'thewhatmatters/wmds#v0.2.0' -s use-wmds -s upgrade-wmds -s report-wmds-gap -a claude-code -y`, then commit `.claude/skills/` and `skills-lock.json`.
9. **Re-copy pasted patterns.** Every Pattern's Show code now compiles in a strict Next 16 app: it exports its component, takes app data and callbacks as typed props, has no placeholders or unused code, and imports only real exports. Replace each pasted copy with `node_modules/@thewhatmatters/wmds/docs/patterns/<id>.tsx` and re-apply only content, data, and handlers. Most affected:
   - **Sites/WhatMatters/Prompt chat → Pattern — landing to chat** (the site's `components/ask-what-matters.tsx`): typed throughout, dead constants removed, step 3 validates with `isIntakeAboutValid`.
   - **Sites/WhatMatters/Intake → Pattern — start a project**: apostrophes escaped in JSX text.
   - **Sites/PitchKit/** — all 15 patterns: exported data types (`PitchKitCreatorIdentity`, `PitchKitPastBrand`, `PitchKitPost`, `PitchKitPageData`, …) and typed props.
   - **Guides/Overlay flows → Pattern — notification preferences**, **Components/Panel → Pattern — end detail rail**, **Components/NavList → Pattern — side nav (settings)**, **Components/SiteNav → Pattern — compact (scrolled)**, **Components/PageHeader → Pattern — toolbar header**: were outlines with placeholders; now full mirrors of the canvas.
10. **FooterReveal: pass the footer content.** **FooterReveal.Ruled** and **FooterReveal.Brand** no longer ship content defaults (the ruled footer defaulted to a real email address). `FooterReveal.Ruled` now requires `wordmark` and renders `links`, `email`, `mark`, `copyright`, and `credit` only when passed; `FooterReveal.Brand` requires `headline`, `ctaLabel`, and `wordmark`, and renders `socialLinks` only when passed. TypeScript flags any call that relied on the defaults; pass the values the footer showed before. `footerRevealRuledDefaultCopy`, `footerRevealRuledDefaultLinks`, and `footerRevealDefaultSocialLinks` are removed. Re-copy **Components/FooterReveal → Pattern — ruled grid footer** and **Pattern — marketing hero ruled grid**.
11. **Drop Button `!` overrides.** Replace `className="!w-auto !gap-1.5"` on a `layout="row"` Button with `width="hug"`, and `className="… !justify-start !border-border"` on an outline Button with `emphasis="quiet" align="start"` (keep `w-full` as layout). Re-copy **Sites/WhatMatters/Prompt chat → Pattern — landing to chat**.
12. **Marketing homepage composer.** Replace the hand-rolled pinned prompt with **Components/PromptBar → Pattern — marketing composer**, and pass the ask page's `q` search param to **AskWhatMatters** as `initialPrompt` (re-copy **Pattern — landing to chat**).
13. **RFP submitted:** the pattern's `RfpSubmitted` now takes `onSubmit(draft): Promise<void>` instead of a simulated delay. Re-copy **Sites/WhatMatters/RFP submitted → Pattern — RFP submitted** and pass your request.
14. **Add `npx wmds-check` to CI** (optional, recommended). Start with errors only; add `--max-warnings 0` once the warnings are cleared.
15. **Update Storybook links** in app docs and code comments. Paths changed: **Examples/…** and **Patterns/…** are now **Sites/WhatMatters/…**, **Sites/PitchKit/…**, or **Guides/…**, and components moved from `Components/{Category}/{Name}` to `Components/{Name}` (families: `Components/Button/…`, `Components/Card/…`, `Components/Checkbox/…`, `Components/Radio/…`). Pattern names and their Show code did not change.

### Changed

- **One module per source file.** An app that imports only `Button` bundles 148 KB minified (48 KB gzip), down from 806 KB. GSAP loads only with **TextSequence**, Rive only with **RiveHand**.
- **Fonts ship in the package** (`dist/files`), and `./theme.css` is self-contained: every partial it imports is in `dist`.
- **RiveHand** loads the Rive runtime from `/rive/rive.wasm` (`riveHandWasmSrc`) instead of a public CDN.
- **`lucide-react`** is a peer dependency.
- **Storybook** is organized as Getting started → Guides → Foundations → Components → Sites (ADR-0026, amended). Components are A–Z with a categorized **Components → Overview**.
- **Agent docs ship in the package** under `docs/`: `exports.json` (every export with category, summary, Storybook page, and patterns), `components.md` (component and token contracts), `component-contracts.md`, and `patterns/<id>.tsx` — every Pattern's Show code with a header naming the pattern and version.
- **Newly exported:** `ButtonIcon`, `BadgeIcon`, `buttonSizeForCluster`, `iconButtonSizeForCluster`, `clusterComponentSizeMap`, `clusterTiers`, and `ClusterTier`. Show code and the docs already told apps to use them.
- **Show code is checked in a consumer app.** CI pastes every pattern into `fixtures/next-consumer` (Next 16, React 19, strict TypeScript, `eslint-config-next`) and requires zero `tsc` errors and zero eslint warnings.
- **CalEmbed** shows a visitor-facing empty state (`emptyTitle`, `emptyDescription`) when no calendar is mounted, instead of developer theming notes.
- **Button** gains `width` (`fill` | `hug`, row layout), `align` (`center` | `start`, pills), and `emphasis` (`strong` | `quiet`, outline role). New patterns: **Pattern — row (hug)**, **Pattern — suggestion pills**.
- **PromptBar** mounts on the marketing homepage: **Pattern — marketing composer** pins it to the bottom of the viewport and hands off to the ask page.
- **Motion choreography tokens** `--motion-stagger`, `--motion-beat`, `--motion-blur-reveal`, with `motionStaggerSeconds()`, `motionBeatSeconds()`, `motionBlurReveal()`, and the newly exported `readMotionDurationSeconds()`. Show code no longer hard-codes blur or timing values.
- **RiveHand** passes `stateMachine` (not the deprecated `stateMachines`) and silences only Rive's `state-machine-inputs` deprecation until the art exposes a view-model boolean.
- **`wmds-check`** consumer audit (`npx wmds-check`): raw controls, `!` overrides on WMDS components, raw color / type / motion values, and pasted patterns that drift from the installed version. See **CONSUMING.md → Consumer check**.
- **Agent skills** in `skills/`: `use-wmds`, `upgrade-wmds`, `report-wmds-gap`, installable with the `skills` CLI. The package exports `./docs/*` and `./CHANGELOG.md` so scripts can `require("@thewhatmatters/wmds/docs/exports.json")`.
- The package is published to npm under the MIT license. `public/rive/interactive-icon-set.riv` and its credits ship in the package.
