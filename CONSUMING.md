# Using WMDS in other apps

## Philosophy — pattern-first

WMDS is **not** utility-class-first. You do **not** build product UI by composing `bg-primary`, `text-sm`, and ad-hoc borders across the app.

**Do this:**

```tsx
import { Button, Badge, Chip, ChipFilterGroup, IconButton, Input, Status } from "@thewhatmatters/wmds";
import "@thewhatmatters/wmds/styles.css";

<Button status={status}>Submit</Button>
<Button role="secondary" count={3}>Inbox</Button>
<Button role="primary" icon={<Plus strokeWidth={2} />}>New item</Button>
<Button role="ghost" layout="row" type="button" onClick={…}>
  <span>Due date</span>
  <span>Sep 12</span>
</Button>
<IconButton icon={<Settings strokeWidth={2} />} aria-label="Open settings" title="Settings" />
<Badge variant="success">Online</Badge>
<span className="inline-flex items-center gap-1.5">
  <Status variant="dot" tone="success" besideLabel />
  Online
</span>
```

Find a component A–Z under **Components/** (or by category on **Components → Overview**), read **Guides/** for cross-component choices — copy the named **Pattern** story JSX and state wiring; do not re-style with utilities. Guides pages are not exported from the package. Product pages and flows are each app's own code; WMDS Storybook does not mirror them.

**Show code is the product contract.** Pattern story **Show code** (`storyCopySource`) is the drop-in implementation for consuming apps. It must stay a literal mirror of the live canvas — same layout, chrome, spacing, and typography. Copy Show code; do not choose between the Storybook iframe and an older freeze, and do not reconstruct the page from Storybook-only example modules (`*Example.tsx`, `*Styles.ts`). When the canvas changes, Show code is updated to match; apps re-copy the new freeze.

Page-level Example canvases include a Storybook-only grid inspector while designs are being tuned. Show code freezes the approved `--grid-max` / `--grid-column-gap` values and omits **ExampleGridControls** and other development chrome, so the copied result contains only `@thewhatmatters/wmds` exports and product layout.

**Not this:**

```tsx
// Avoid — re-inventing WMDS patterns
<button className="rounded-full bg-primary px-5 …">Submit</button>
<Button startSlot={<img … />} badge="New" variant="success" />
```

Use Tailwind in your app for **page layout** and spacing **between** WMDS components. For a consistent page spine, copy **`grid-page` + `band`** (below) — do not invent a Pitchkit layout atom. Use **`className` on a component** for layout tweaks (width, margin) — not for new variants or colors.

New visuals require a WMDS component or Example pattern — see **`docs/adr/0004-pattern-first-not-utility-first.md`**.

For a list or rail that overflows its parent, apply **`scroll-fade-y`** or **`scroll-fade-x`** to the scrolling element. Keep the parent surface and border on a wrapper so the mask only dissolves content:

```tsx
<div className="overflow-hidden rounded-lg border border-border bg-card">
  <ul className="scroll-fade-y max-h-64 overflow-y-auto">…</ul>
</div>
```

The fade tracks the scroll boundary without JavaScript. See **Foundations → Scroll fade** for one-edge, RTL, and size controls.

## Requirements

- **React** 18 or 19
- **Tailwind v4** recommended — import WMDS styles or theme
- **Motion** — `npm install motion` when using animated components
- **Lucide** — `npm install lucide-react`. Peer dependency: components import their own icons, and apps pass icons into component props
- **visx** — `npm install @visx/visx` when using **Chart** (peer dep; WMDS composes `@visx/*` primitives — see **ADR-0012**)
- **Rive** — `npm install @rive-app/react-canvas` when using **RiveHand** or **Pattern — marketing hero**. WMDS lists it as a dependency and does not bundle the runtime. Copy `public/rive/interactive-icon-set.riv` into the app at `public/rive/interactive-icon-set.riv` so it is served at `/rive/interactive-icon-set.riv`. Copy `node_modules/@rive-app/canvas/rive.wasm` to `public/rive/rive.wasm` so the runtime loads from the app at `/rive/rive.wasm` (`riveHandWasmSrc`). Copy it again when the Rive package version changes. When the file is missing the runtime falls back to its CDN build and logs a warning. Paste the pattern into a Next.js App Router file that starts with `"use client"`. The Show code already includes that directive. Hand art is CC BY 4.0, Silvia Sguotti and Gabriele Montinaro. See **ADR-0034**.
- **GSAP** — `npm install gsap @gsap/react` when using **TextSequence**. WMDS lists both as dependencies and does not bundle the runtime. Only **TextSequence** imports them. Every other component stays on `motion`. See **ADR-0037**.

## Install

### From npm (default)

```bash
npm install @thewhatmatters/wmds@^0.2.0
```

Install the peers the components you use need (see **Requirements**): `react`, `react-dom`, `motion`, `lucide-react`, and `@visx/visx` for **Chart**.

**Upgrade** with one command, then read **`CHANGELOG.md` → Consumer actions** for every version you crossed:

```bash
npm install @thewhatmatters/wmds@latest
```

Versions follow semver. While the major version is `0`, a minor bump (`0.3.0`) can break the app, so `^0.2.0` accepts patches only and a minor upgrade is always a deliberate `npm install @thewhatmatters/wmds@^0.3.0`. The changelog ships in the package: `node_modules/@thewhatmatters/wmds/CHANGELOG.md`.

### Moving from a git pin

The npm package is **`@thewhatmatters/wmds`**. Git installs were named `@whatmatters/wmds`; that npm scope belongs to another account. Apps that pinned a commit (`"@whatmatters/wmds": "github:thewhatmatters/wmds#<sha>"`) switch with:

```bash
npm uninstall @whatmatters/wmds
git grep -l '@whatmatters/wmds' | xargs perl -pi -e 's#\@whatmatters/wmds#\@thewhatmatters/wmds#g'
npm install @thewhatmatters/wmds@^0.2.0
```

The second line renames every import, CSS `@import`, and config reference in tracked files.

Then follow **0.2.0 → Consumer actions** in `CHANGELOG.md` and commit `package.json` and `package-lock.json` together.

Git installs keep working while apps move — the `prepare` script builds `dist` on install. To change a git pin, run `npm install github:thewhatmatters/wmds#<sha>`. Do not edit the hash in `package.json` by hand: the lockfile keeps the old commit's integrity and `npm install` skips the update.

### Local checkout (same-day iteration)

To try an unreleased WMDS change in an app before it is published, install a tarball built from the checkout. It is exactly what npm would publish, and the app keeps its own single copy of React:

```bash
# in the WMDS checkout, after each change
npm install            # first time only
npm pack               # builds dist, writes thewhatmatters-wmds-<version>.tgz

# in the app
npm install ../wmds/thewhatmatters-wmds-0.2.0.tgz
```

Repeat both steps after each WMDS change. When done, return to the published version so the `file:` entry is not committed:

```bash
npm install @thewhatmatters/wmds@^0.2.0
```

**Faster loop (symlink).** `npm install ../wmds` links the checkout instead, and the app sees each `npm run build` without reinstalling. The linked package resolves `react` from the checkout's own `node_modules`, which gives the app two copies of React (invalid hook call). Only use it when the bundler dedupes React — Vite: `resolve: { dedupe: ["react", "react-dom"] }`. In Next.js prefer the tarball; if you do link, the checkout must sit inside `turbopack.root`.

## Agent skills and docs

The package ships docs for coding agents in `node_modules/@thewhatmatters/wmds/docs/` (start at `docs/README.md`). Paste the block from `docs/consumer-agents.md` into the app's `AGENTS.md` or `CLAUDE.md`.

Three agent skills live in this repository under `skills/`. Install them with the [`skills` CLI](https://github.com/vercel-labs/skills), pinned to the release tag that matches the installed package:

```bash
npx skills add 'thewhatmatters/wmds#v0.2.0' -s use-wmds -s upgrade-wmds -s report-wmds-gap -a claude-code -y
```

| Skill | When the agent uses it |
|-------|------------------------|
| `use-wmds` | Before writing or changing UI: find the component or pattern, props not utilities, `className` for layout only, tokens only, copy Show code verbatim with its version header |
| `upgrade-wmds` | When bumping `@thewhatmatters/wmds`: install, apply every Consumer actions step, re-sync pasted patterns, refresh the skills, run checks |
| `report-wmds-gap` | When WMDS is missing something: what to file, where, and how to open a WMDS pull request that follows `AGENTS.md` |

The command copies the skills into `.claude/skills/` and records them in `skills-lock.json`; commit both. Add more `-a` agents (for example `-a codex`) to install for them too. The **upgrade-wmds** skill re-runs the command with the new tag.

## Consumer check

The package ships `wmds-check`, an audit to run in the app's CI:

```bash
npx wmds-check                     # scans src, app, components, pages
npx wmds-check app components --max-warnings 0
```

| Rule | Level | Flags |
|------|-------|-------|
| `raw-control` | error | `<button>`, `<input>`, `<select>`, `<textarea>` where a WMDS component exists |
| `important-override` | error | `!` utilities in `className` on a component imported from `@thewhatmatters/wmds` |
| `raw-color` | error | hex, `rgb()`, `hsl()`, `oklch()` values in `className` or `style` |
| `styles-with-tailwind` | error | `@thewhatmatters/wmds/styles.css` imported in an app whose CSS also has `@import "tailwindcss"` — use `theme.css` from the Tailwind entry ([Wire up styles](#wire-up-styles)) |
| `raw-type` | warning | `text-sm`-style sizes or `text-[…]` — use `type-*` utilities |
| `raw-motion` | warning | `duration-[…]`, `ease-[…]`, `delay-[…]`, numeric Motion durations |
| `pattern-drift` | warning | a pasted pattern's markup or classes differ from `docs/patterns/<id>.tsx` in the installed version — its elements in order, its `className` and `style` values, and its `*Classes` constants. Content, data, handlers, and exported names may change without a warning |
| `pattern-stale` | warning | a pasted pattern's header names an older version |
| `pattern-removed` | error | a pasted pattern's id no longer ships |

It is a line-based heuristic, not a parser. Silence a deliberate exception on the line or the line above with `// wmds-check-ignore <rule> <reason>`, and report the gap to WMDS. `--json` prints machine-readable output.

## Wire up styles

Pick **one** entry, by whether the app runs Tailwind itself.

**The app has its own Tailwind** (`@import "tailwindcss"` in its CSS — a Next app usually does): import the theme from that same file, after Tailwind, and **do not** import `styles.css` anywhere.

```css
/* app/globals.css */
@import "tailwindcss";
@import "@thewhatmatters/wmds/theme.css";
```

That entry brings the tokens, the fonts, the collapse utilities, and an `@source` for the package's built modules, so the app's one Tailwind build generates the utilities the components use, with every base class ordered before every responsive one.

**The app has no Tailwind:** import the prebuilt sheet once.

```tsx
import "@thewhatmatters/wmds/styles.css";
```

**Never both.** `styles.css` is a finished Tailwind build with its own `@layer utilities`. Beside the app's build the two utilities layers merge, and inside them the later sheet wins at equal specificity: a WMDS `md:flex` from the earlier sheet loses to the app's `hidden`, so responsive layouts (a rail that shows from `md`, a phone-only button) break at the breakpoint. `npx wmds-check` fails this (`styles-with-tailwind`).

**Fonts ship in the package.** Geist Sans, Geist Mono and Geist Serif (one weight, 400) are in `dist/files`, and both style entries reference them. Do not install `@fontsource-variable/*` / `@fontsource/*` or copy font files into `node_modules`. The fonts are under the SIL Open Font License 1.1; its text and the copyright notice sit beside them as `dist/files/LICENSE-geist.txt`, `dist/files/LICENSE-geist-mono.txt` and `dist/files/LICENSE-geist-serif.txt`.

**Imports are per module.** The package builds one module per source file, so an app loads GSAP only when it imports **TextSequence** and Rive only when it imports **RiveHand**.

## Dark mode

```tsx
<html data-theme={dark ? "dark" : undefined}>
```

Toggle on any ancestor — same token names, values from `colors.css`.

## Kit themes (soft, paper, studio, report, pitchkit)

Fixed looks for a page an app's user chooses (the PitchKit kit), set the same way, on `<html>` or on the page's own wrapper:

```tsx
<div data-theme={kitTheme /* "soft" | "paper" | "studio" | "report" | "pitchkit" */} className="bg-body text-fg">
```

| `data-theme` | Scheme | Look |
|---|---|---|
| `soft` | light | Warm paper. |
| `paper` | light | Soft's warm paper, display steps in Geist Serif at regular weight, and a dark card (`Card tone="inverse"`, `Band tone="inverse"`) in the warm ink `#2a241c`, not the WhatMatters navy. |
| `studio` | dark | Deep ink page, filled cards with no stroke and a 20px corner, amber actions and marks. `Card tone="field"` is an amber card with an ink button. Every dark value it doesn't set (status, chart, shadows) comes from `dark`. |
| `report` | light | Flat white page, square surfaces ruled by a hairline (no shadows), ink actions, one red accent: `--color-brand` and the first chart colour (`border-brand` for a rule over a card). Display steps in Geist Mono at regular weight. |
| `pitchkit` | light | The default kit: the WMDS light page (`#f8f8f8`) and ink (`#171717`, muted `#6a6a6a`), white cards on a 1px `#e5e5e5` hairline with no shadow and a 20px corner, the slate primary (`#39485c`) for actions, bars and chart marks (also `--color-brand` and the first chart colour), display steps in Geist Serif at regular weight. Light only. |

A kit theme replaces light or dark: it does not follow the viewer's setting. Same token names, so no component takes a `className` to re-theme. On a wrapper, every mixed role of `paper`, `studio`, `report` and `pitchkit` (the field, the brand tint, hovers) is worked out again from the theme's values; these four own their palette, so brand-kit knobs set on `:root` don't reach inside them. `soft` behaves as before. See **Foundations → Themes**.

## Grid spine (page layout)

WMDS ships a Müller-Brockmann **app** grid (`--profile=app`): column-line + 8px baseline, relaxed rows. Tokens live in **`src/theme/grid.css`** and are included in `@thewhatmatters/wmds/styles.css` (and `theme.css` → `grid.css`).

**`--spacing` stays 4px.** Even multiples = 8px baseline. Do not re-scale spacing in the app.

### Tokens (already on `:root` after the style import)

| Token | Meaning |
|-------|---------|
| `--grid-cols` | 4 / 8 (`md`) / 12 (`lg`) |
| `--grid-gutter` / `--grid-margin` | 16px mobile, 24px from `md` |
| `--grid-column-gap` | Uniform inter-column gap override; defaults to `--grid-gutter` |
| `--grid-baseline` | 8px (`calc(var(--spacing) * 2)`) |
| `--leading-base` | 24px — also `leading-base` |
| `--grid-max` | 80rem |

Override on a wrap if a screen needs a different max width (`style={{ "--grid-max": "100%" }}`) or column gap (`style={{ "--grid-column-gap": "16px" }}`). Responsive Tailwind arbitrary properties are also valid page layout: `[--grid-column-gap:12px] md:[--grid-column-gap:20px]`. Do not fork a second `--grid-*` set in Pitchkit.

### Band classes

```tsx
import { GridOverlay } from "@thewhatmatters/wmds";

<div className="grid-page">
  <GridOverlay />
  <div className="band">
    <section className="col-span-full lg:col-span-6">…</section>
    <aside className="col-span-full lg:col-span-6">…</aside>
  </div>
</div>
```

- **`grid-page`** — wrap + column tracks. Mount **GridOverlay** as a child of this box so it inherits that page's `--grid-max`, margin, and gutter. Column guides and margin lines then cover the rest of the document, including sections that sit before the page, on those same tracks. An empty page (no bands, only the overlay) still paints those guides over the hero. Baseline stays in the page box. No extra class on the preceding section.
- **`band`** — subgrid of those tracks (`@supports` fallback repeats `--grid-cols`).
- Place by **column line** (`col-span-*` / `col-start-*`). This is layout, not a new atom.

CSS-only (no React overlay): add `class="grid-on"` on `<html>` and an empty `<div class="grid-guides"><div class="grid-guides-cols"></div><div class="grid-guides-baseline"></div>…</div>` inside `grid-page`. That paints inside the page box. Prefer `GridOverlay` when React is present — it is what spreads the column guides over preceding sections.

### Overlay (`g`)

`GridOverlay` composes the **`tailwindcss-react-grid-overlay` contract** (press **g**, React, columns) but stays a child of `grid-page` so the tracks cannot drift from that page. A viewport-sized overlay ignores `--grid-max` and is the misaligned one. WMDS does not depend on the npm package.

- Press **g** (ignored in inputs). Optional `visible` / `visibleByDefault` / `onVisibleChange`.
- Mount in Storybook and local demos. Do **not** lock Pitchkit chrome to the overlay.
- Storybook: **Foundations → Grid**.

Pattern-first: apps **copy this wrap** from WMDS. No Pitchkit `Grid` / `Page` molecule.

## Components

Import from the package — configure via **props**, not utility strings:

```tsx
import {
  Button,
  IconButton,
  Badge,
  Card,
  Chip,
  ChipFilterGroup,
  Input,
  Search,
  Status,
  Accordion,
  TaskRows,
  buttonRoles,
  getNextButtonStatus,
  type ButtonRole,
  type ButtonStatus,
} from "@thewhatmatters/wmds";
```

| Component | Key props | Storybook |
|-----------|-----------|-----------|
| `Button` | `role` (`primary` \| `secondary` \| `ghost` \| `destructive` \| `inverse` \| `outline`), `layout` (`pill` \| `row` \| `nav`), `size`, `phone` (`md`: the 44px size below 640px), `status` (with `icon` — **Pattern — copy button**), `icon`, `endIcon`, `mono`, `count`, `render`, `external` (with `render={<a href />}`) | Components/Button/Button — copy a **Pattern** story (`row` for flat detail lines; **Pattern — secondary action** for the gallery intro — `role="secondary"`, label Start a project, no className) |
| `IconButton` | `icon`, `aria-label`, `role`, `size`, `phone`, `fab`, `loading`, `title` | Components/Button/IconButton — copy a **Pattern** story |
| `Chip` | `size`, `value`, `selected`, `onRemove`, `icon`, `count`, `readOnly` | Components/Chip — use `ChipFilterGroup` for multi-select filters |
| `Input` | `label`, `description`, `status`, `message`, `loading`, `endBadge`, `icon`, `size` | Components/Input — pill shell; Required via `endBadge={<Badge>…</Badge>}` |
| `Search` | `size`, `placeholder`, `onSubmit` | Components/Search — inline input + button row |
| `PromptBar` | `value`, `onValueChange`, `onSend`, `placeholder` (default Ask anything…), `start`, `end` | Components/PromptBar — **Pattern — prompt bar**. Wide pill, inline field (one line empty, up to 3 lines, then scroll), inset **IconButton** send. Muted until there is text, then `--color-brand` (`#011272`). Enter sends. `start` takes the brand mark; `end` takes extra inset controls. Voice and attachments are not part of this version. |
| `ChatDock` | `title`, `subtitle`, `mark`, `greeting`, `messages` (replies may carry `copyText`, `meta`, `feedback`), `thinking`, `suggestions`, `followUps`, `followUpsPlacement`, `onSend`, `onSuggestionSelect`, `onMessageFeedback`, `gate` (**ChatDock.Gate**), `gateSubtitle`, `disclaimer` | Components/ChatDock — **Pattern — chat dock**. The site assistant: a pinned **PromptBar** with suggested-question pills on hover that opens into a non-modal chat window (full screen on phones). The app owns the conversation and the request, and passes `followUps` for the latest reply when it has them (shown under the reply by default). Finished replies get Copy, thumbs, and a score row from `copyText`, `onMessageFeedback` with `feedback`, and `meta`. Start a project runs as a `gate` in the conversation, under the latest message, with the composer off until it finishes — **Pattern — start a project gate**. Replaces the separate ask page. |
| `Card` | `variant`, `shape`, `padding` | Components/Card/Card — `Card.Header` (`start` | `end`), **`Card.Body` slot** (no default fill), `Card.Footer` |
| `Accordion` | `variant`, `flush` (plain), `Accordion.Item` `leading` / `label` / `trailing` / `open` | Components/Accordion — FAQ, settings sections; **Pattern — flush** for filter groups. Closed panels leave the tab order |
| `Breadcrumb` | `items` (`{ label, href }`, current page last), `maxItems`, `separator` (`chevron` \| `slash`), `variant` (`sans` \| `mono`), `renderLink`, `labels` | Components/Breadcrumb — **Pattern — path**, **long path**, **router links**, **editorial** |
| `Carousel` | `aria-label` or `aria-labelledby` (required), `itemWidth` (percentage of the row: a number or `{ base, sm, md, lg }`), `snap`, `bleed`, `fade`, `progress` (`center` \| `start` \| `full` \| `none`), `labels`, `Carousel.Item` | Components/Carousel — **Pattern — image carousel**. Drag, scroll, keys, or the scrubber; no loop. `controls="overlay"` puts the arrows and the count on the picture, one slide at a time — **Pattern — slides on a picture**. Not a scroll-driven gallery (**ScrollHorizontal**) |
| `DescriptionList` | `layout` (`inline` \| `stacked`), `rule` (`solid` \| `dotted` \| `none`), `variant` (`sans` \| `mono`), `DescriptionList.Item` `name` / `layout` | Components/DescriptionList — **Pattern — post metadata**, **Pattern — details** |
| `SectionCaption` | `children`, `as`, `id`, `end`, `marker`, `rule` | Components/SectionCaption — **Pattern — column caption**, **Pattern — caption with an action** |
| `Prose` | `size` (`lg` \| `md`), `measure` (`reading` \| `none`), `as` | Components/Prose — **Pattern — article body**. Full page: **Guides/Post page → Pattern — post page** |
| `IndexList` | `captions`, `size`, `titleAs`, `empty`, `IndexList.Item` `meta` / `title` / `href` or `render` / `preview` | Components/IndexList — **Pattern — post index**. With filters: **Guides/Filter panel → Pattern — filtered index** |
| `LinkTile` | `title`, `href` / `render`, `external`, `media`, `ratio`, `meta`, `tag`, `source`, `loading` | Components/LinkTile — **Pattern — resource tile**, **Pattern — router link** |
| `TileGrid` | `layout` (`masonry` / `uniform`), `columns`, `empty`, `busy`, `TileGrid.Item` | Components/TileGrid — **Pattern — tile grid**. With filters: **Guides/Filter panel → Pattern — filtered grid** |
| `FilterPanel` | `groups`, `selection`, `onSelectionChange`, `resultsLabel`, `labels`; `FilterPanel.Rail` / `.Trigger` / `.Sheet`; `useFilterSelection`, `matchesFilterSelection`, `countFilterOptions` | Components/FilterPanel — **Pattern — filter panel** |
| `TaskRows` | `variant`, `status`, `meta`, `detailsLayout`, `TaskRows.Detail` | Components/TaskRows — **Pattern — status rows**, **capsules**, **action details** (`Detail variant="button"`), **tag chips** (`Chip readOnly size="xs"`), detail lines (`Detail` + `onPress` → `Button layout="row"`) |
| `Badge` | `variant`, `size`, `emphasis` (`solid` \| `muted` \| `outline`), `mono`, `render` (tag links), `count`, `icon`, `avatar`, `iconOnly` | Components/Badge — copy a **Pattern** story. `avatar={{ src, alt }}` is a leading round **Avatar** sized to the badge (`badgeAvatarSize`: sm → 20px, md → 24px) and is mutually exclusive with `icon`. Pass `alt=""` when the label already speaks the word. |
| `Status` | `variant`, `tone`, `label`, `besideLabel`, `pulsing`, `active`, `step` | Components/Status — `variant="ring"` or `variant="dot"` |
| `FooterReveal` | `FooterReveal.Content`, `FooterReveal.Footer`, `FooterReveal.Brand` (`headline`, `ctaLabel`, `onCtaClick`, optional `ctaHref`, `wordmark`, `socialLinks`), `footerRevealFieldClasses` | Components/FooterReveal — **Pattern — marketing page** and **Pattern — marketing hero**. Cover sits on the page background; the brand field sticks underneath and sharpens from 12px of blur. Field is `bg-brand` / `text-on-brand` (`#011272`). The wordmark is `--color-brand-soft`, spans the footer width, and is cropped at the bottom edge. CTA is **Button** `role="inverse"` `type="button"` (`onCtaClick` opens the project modal). Pass `ctaHref` only to render a link. Reduced motion stays sharp, including the server render (the SSR snapshot is sharp, so a Next page does not hydrate a leftover blur). The root does not clip, so **GridOverlay** guides still cover the hero. The marketing hero's guide `grid-page` uses `!py-0` so the expanded gallery tile meets the footer with no page-background strip. |
| `HeroIntro` | `lead`, `children`, `step` (`large` default \| `display`), `className` (layout only) | Components/HeroIntro — **Pattern — two-line intro**. Also composed by **Components/HeroTileStack → Pattern — marketing hero**. `lead` is the first sentence. Children always start on the next line. Both steps are `type-display-2` at normal weight (`!font-normal`) and `text-balance`, the same font-size as **ScrollHorizontal.Intro**. Keep “Austin, Texas” together with a non-breaking space. `lead` wraps, including from `md`. `large` (default) is columns 4–9 from `lg`. `display` is full width of the page grid — **Pattern — marketing hero text sequence** and **FooterReveal → Pattern — marketing hero with sequenced gallery**. The shell is `grid-page` with the page block pad removed. Do not insert a line break in the copy. |
| `TextSequence` | `children`, `stagger`, `delay`, `trigger` (`mount` \| `inView`), `idle` (default off), `lines` (default on), `emphasis` (`alternate` \| `none`), `TextSequence.Shape` `variant` + `tone` (`brand` \| `brand-soft` \| `accent` \| `info-muted`), `className` (layout only) | Components/TextSequence — **Default**, **Shapes**, **Reduced motion**. **HeroTileStack → Pattern — marketing hero text sequence** sequences the intro only. **ScrollHorizontal.Intro** runs the gallery statement through **TextSequence** inside the `h2` (`emphasis="none"`, `trigger="inView"`). **FooterReveal → Pattern — marketing hero with sequenced gallery** shows both. Words slide up behind a mask; shapes pop between neighbors. Marks are about 1.15em tall (pills about 2.2em wide) with a 14px floor, centered on the line so the leading does not jump. Softer tones use a two-stop gradient between those tokens. `idle` spins asterisks and stretches pills. `prefers-reduced-motion` stays at rest (same as the server render). Shapes are `aria-hidden`. The plain sentence is the accessible name once split. Parent owns the type step. `npm install gsap @gsap/react`. See **ADR-0037**. |
| `HeroTileStack` | `tiles`, `tileSize`, `strength`, `velocityFactor`, `maxVertical`, `spring` | Components/HeroTileStack — **Pattern — marketing hero**. Square tiles, `--hero-tile-size`, max `tileSize` (400px), tighter pile below `md`. Scatter distances scale with the painted tile. Place **SiteNav** above the hero; the hero section is `min-h-[calc(100svh-var(--site-nav-height))]`, `shrink-0`, and `justify-center-safe`. It centers when the copy fits. When the copy is taller, the section grows and the content starts below the nav with the section's top padding. **HeroIntro** is the `h1` (`lead` + children) on centered `type-display-2` at normal weight and display-2 leading, the same size and line-height as the gallery statement. The first sentence wraps, including from `md`; the rest always starts on the next line. The sequenced hero h1 is only “An Austin, TX studio specializing in brand and product design.” (“Austin,” and “TX” stay together). A rock **RiveHand** sits `inline` immediately after “TX”, inside that nowrap phrase (drawn hand about 1.15em, centered, `aria-hidden`). That heading has no second sentence and no circle or pill. The gallery statement places the point hand after “is a first impression”. It sits on `grid-page` (same `--grid-max`, margin, gap, and column count as the guides): columns 4–9 from `lg` (`lg:col-start-4 lg:col-end-10`, 6 of 12 columns, centered), full width of that page grid below `lg`. The tile fan is the last element. Pointer over the fan springs tiles left and right away from it; a quick move adds a small vertical nudge that settles when the pointer slows; leave springs them back. Default `strength` (`120`) stays near the stack — raise it for a wider scatter. `velocityFactor` (`0.02`) and `maxVertical` (`24`) tune that nudge. Reduced motion stays on the resting fan. Coarse pointers get one gentle tap scatter, then a spring back. |
| `ScrollHorizontal` | `items` (`id`, `label`, optional `color`), `heading` (`sr-only` while pinned, visible when motion is reduced; omitted when `intro` is set), `intro` (`ScrollHorizontal.Intro`: `eyebrow`, `statement`, optional `action` — `{ label, onClick }` for a modal button or `{ label, href }` for Button `render={<a href />}`), `expandLast` (default false), `expanded`, `className` (layout only, root) | Components/ScrollHorizontal — **Pattern — project gallery**. Also under the hero in **HeroTileStack** and **FooterReveal** **Pattern — marketing hero** (`expandLast`). Each card is a solid token-color placeholder; `label` is the accessible name (`sr-only`). `heading` names the section and stays `sr-only` on the pinned window. `intro` (**Pattern — gallery intro**, and the marketing-hero-with-gallery-intro stories) is the first panel: **Badge** label pill (neutral, the category pill), `type-display-2` statement through **TextSequence** (normal weight, once when the panel scrolls into view), **Button** `role="secondary"` labeled Start a project (no className, no icon). Pass `action={{ label: "Start a project", onClick }}` to open the project modal, or `href` when the action navigates. **FooterReveal → Pattern — marketing hero ruled grid** is the full page: sequenced hero, this intro, `expandLast`, and **FooterReveal.Ruled**. The statement is “Every screen is a first impression and we make yours the one they remember.” with an asterisk after screen, a point **RiveHand** after impression, and a diamond after yours. The eyebrow names the section. The `h2` keeps the plain sentence. At rest the panel's left edge is the page-grid content start; scroll carries it off with the tiles. Tiles follow to the right. Reduced motion stacks the intro above the row. `expandLast` still parks the last card on center before the grow. `300svh` track (`shrink-0` so a flex parent keeps that height), sticky `h-svh` window, translate from the first card centered to the last. `expandLast` uses a `400svh` track: same horizontal distance, then the last tile grows (`clip-path`) to fill the window edge to edge with radius 0 and scrolls away. `expanded` is the slot on that tile. 400×500 / `gap-8` from `sm`; 280×350 / `gap-4` below `sm`; `rounded-xl`. Reduced motion is a native horizontal scroller (`py-12`), including `MotionConfig` `reducedMotion="always"`; with `expandLast` the last tile follows as a static `h-svh` section. The section ends on that tile. **FooterReveal → Pattern — marketing hero** sets `!py-0` on the guide `grid-page` so the tile meets the footer with no page-background strip. |
| `RiveHand` | `hand` (`point` \| `rock`), `size`, `active`, `idle` (default true), `entrance` (`slide-up` \| `grow` \| `none`, default `none`), `className`, `aria-hidden` | Components/HeroTileStack — **Pattern — marketing hero**. `point` is artboard `31_Cigarette` (cigarette removed). `rock` is `29_Rock`. `handFill` is `--color-surface` (fallback `--color-background-surface`; white in light mode). `outline` is `--color-brand` (`#011272` in both themes; hardcoded fallback `#011272`). `inline` sizes the canvas past the artboard padding so the drawn hand is about 1.15em, the drawn hand is centered on the line, and the line box does not grow. Inside a TextSequence the slot pops on the beat halfway between the words beside it, with the same scale, rotation, and `back.out(1.8)` ease as the circle and pill. Idle starts after that pop. The sequenced hero places the rock hand immediately after “TX”, inside the same nowrap phrase. The gallery statement places the point hand after “is a first impression”. `entrance="none"`. `idle` holds `Boolean 1` for 1.1s, then waits a random 1–2s before the next pulse, per hand, while the tab is visible and the sized hand box is in view. Reduced motion draws one static frame once that box has size, then pauses. The sequence pop and idle timers stay off. SSR and hydration render that resting pose; the entrance starts after mount only when motion is allowed. `npm install @rive-app/react-canvas`. Serve `public/rive/interactive-icon-set.riv` at `/rive/interactive-icon-set.riv` and `rive.wasm` at `/rive/rive.wasm`. The pattern file starts with `"use client"`. CC BY 4.0, Silvia Sguotti and Gabriele Montinaro. |
| `ConfettiProvider` | `useConfettiOnMount()`, `useConfetti().fire()`, `origin`, `confettiDefaultColors` | Components/Confetti — playground. **IntakeConfirmation** is the reference composition. Fire on the confirmation surface after the async action resolves, not on the submit click. `fire()` does nothing under reduced motion. |

See **`src/package.manifest.ts`** for the export contract.

### Control heights

Controls are 28, 36, 44 or 48px high. A `size` name is the same height on each of them, with the exceptions under the table:

| `size` | Height | Where | Controls |
|--------|--------|-------|----------|
| `xs` | 28px | A card's header | `Button`, `IconButton`, `MoreMenu`, `SegmentedControl`, `Chip`, `Tab.Group`, `Switch`, `Checkbox`, `Radio` |
| `sm` | 36px | Inside a card | The same, and `Input`, `TextArea`, `Select`, `Combobox`, `Search` |
| `md` | 44px | A dialog, a phone | `Button`, `IconButton`, `MoreMenu`, `SegmentedControl`, `Chip`, `Tab.Group`, `Input`, `TextArea`, `Select`, `Combobox`, `Search` |
| `lg` | 48px | The one main action | `Button`, `IconButton`, `MoreMenu`, `Input`, `TextArea`, `Select`, `Combobox`, `Search` |

`CodeInput` is the exception: its `md` and `lg` cells are 56 and 64px. A `TextArea` holds several lines, so it is taller: at least 80, 96 and 112px at `sm`, `md` and `lg`.

Without a `size`, `SegmentedControl`, `Chip`, `Tab.Group`, `Switch`, `Checkbox`, `Radio` and their groups, and `MoreMenu`, are `sm`; `Button`, `IconButton` and the fields are `md`. In one row, set the same size on each.

- **Touch:** `Button` and `IconButton` at 28 and 36px take taps in an unseen area 44px high. Don't add your own. Keep rows of 28px buttons 16px apart and rows of 36px buttons 8px apart, so the areas don't overlap. Leave 8px between a small `IconButton` and a control that is not right beside it in the markup (in a labelled field, or two or more wrappers deep).
- **Search:** `sm` 36, `md` 44, `lg` 48px, the same as `Input`. `MoreMenu` with an `avatar` is 44px.
- **Phone:** `phone="md"` on a small `Button` or `IconButton` inside a card draws it at 44px below 640px. Not in a card's header.

### Cluster scale in detail rails

Inside expanded **TaskRows** (and other dense rows), use `size="xs"` (28px) so controls sit below row titles — not beside them at default sizes:

| Detail content | Compose |
|----------------|---------|
| External app / map actions | `TaskRows.Detail variant="button"` → **Button** `size="xs"` |
| Tags / attributes | `Chip readOnly size="xs"` in `detailsLayout="chips"` |
| Label / meta line with tap action | `TaskRows.Detail` + `onPress` → **Button** `layout="row"` `role="ghost"` |

Controls in one row take one `size` — see **Control heights** above, **Foundations → Cluster** and **ADR-0011**.

## Icons

**Lucide only** until further notice. Pass icons into component props — do not embed icon styling utilities in app code.

```tsx
import { Plus } from "lucide-react";

<Button icon={<Plus strokeWidth={2} />}>New item</Button>
```

Browse [lucide.dev/icons](https://lucide.dev/icons/).

## Customization

### Design knobs (shape)

A site whose design isn't WMDS's default shape (rectangular buttons instead of pills, squarer cards) changes it with **design knobs**: allow-listed CSS variables that every component reads. Don't restyle components with `className`. A knob reshapes every component inside the element it's set on, and keeps focus rings, hit areas and nested radii consistent.

| Knob | Default | Reshapes |
|------|---------|----------|
| `--radius-control` | pill | Button, IconButton, Input, Search, Select, Chip, PillGroup, Badge, SegmentedControl, Tab, the compact SiteNav bar. Multi-line controls (TextArea, NavList rows) use 12px or the knob, whichever is smaller. |
| `--radius-surface` | `16px` | Card layout shells and occupants, Dropdown menus, Toast, ChatQa, Carousel. Smaller surfaces scale with it: Stat, LogView and Skeleton at ¾ (12px), a padded Card at ½ (8px). |

Avatars, status dots, spinners, radios, switches, progress bars and chart marks stay round.

Set knobs for the whole app on `:root` in `brand.css` (below), or for one page or section with a Tailwind arbitrary property on a plain wrapper:

```tsx
<main className="grid-page [--radius-control:4px] [--radius-surface:6px]">…</main>
```

Derived radii (`--radius-control-inner`, `--radius-control-box`, `--radius-surface-md`, `--radius-surface-sm`, `--radius-card-shell`, `--radius-card-body`) follow the knobs; don't set them. See **Foundations → Shape → Design knobs — rectangular controls**.

### Error notices

Three variables change every **Notice** `tone="error"` in the app: the fill, `--notice-error-ground` (default: the error colour at 10% in the surface); the copy, `--notice-error-body` (default: `--color-text-secondary`); and the underline at rest of a **TextLink** in it, `--notice-error-underline` (default: the underline every **TextLink** has, `--color-border-emphasized`; `currentColor` is the link's own colour). WMDS sets none of them. Set them in the same rule as the theme, so a nested `data-theme` gets its own values, and keep the copy at 4.5:1 on the fill:

```css
:root {
  --notice-error-ground: var(--color-error-muted);
  --notice-error-underline: currentColor;
}
[data-theme="dark"] {
  --notice-error-ground: var(--color-error-muted);
  --notice-error-body: var(--color-text-primary);
}
```

### Brand kit (type and section colours)

A client's brand on WMDS is a short `brand.css` (imported after `styles.css`, unlayered) that sets **allow-listed** knobs. Each knob is read by every component that needs it; nothing else is overridable, so contrast and layout stay guaranteed.

| Knob | Default | Reads it |
|------|---------|----------|
| `--font-family-heading` | Geist | `type-heading-*`, and every display step when `--font-display` is unset |
| `--text-large-weight` | `400` (regular) | `type-large` subtext. Body and subtext at 1.5rem and below stay regular or lighter; raise it only for a face that reads too thin |
| `--font-display` | unset (the heading face) | every `type-display-*` step (`hero`, `xl`, `1`, `2`, `3`) |
| `--font-display-weight` | each step's own (700 / 600) | display steps: set `400` for a one-weight face, so nothing is faux-bolded |
| `--font-display-tracking` | each step's own | display steps: `0` for a condensed face |
| `--font-display-case` | unset | display steps: `uppercase` for a face set in capitals (the accessible name stays the written text) |
| `--font-serif` | Geist Serif (400 only), then the system serif | a slot: point `--font-display` or `--font-family-heading` at `var(--font-serif)`, with `--font-display-weight: 400` |
| `--text-display-hero-size` | `clamp(3.5rem, 16vw, 16rem)` | `type-display-hero` (a condensed face carries more vw) |
| `--color-brand-surface` / `--color-on-brand-surface` | the navy / white | **Band** `tone="inverse"` |
| `--color-on-brand-surface-muted` | 72% of the ink on the surface | secondary text on `inverse` |
| `--color-brand-surface-primary` / `--color-on-brand-surface-primary` | unset: the surface's ink as the fill, the surface as the label | primary controls (**Button** `primary`, checked **Checkbox** / **Radio** / **Switch**) on `inverse`. Set it when the brand's action colour stands out on its dark surface (3:1 against it, 4.5:1 for its label) |
| `--color-field` / `--color-on-field` | the primary pair | **Band** `tone="field"` |
| `--color-on-field-muted` | the ink itself | secondary text on `field` |
| `--color-paper` | the WMDS page (`#f8f8f8`) | the light page: `bg-body` and `bg-muted`. A light colour (a cream, a drafting paper) |
| `--color-on-paper` | the WMDS ink (`#171717`) | text on the page and on white surfaces (`text-fg`) |
| `--color-on-paper-muted` | 72% of the ink on the paper | secondary text and field hints (`text-muted`) |
| `--color-paper-rule` | the WMDS hairline; stronger rules are 16% of the ink on the paper | rules and hairlines (`border-border`, `border-border-emphasized`) |

The font knobs also work on a section wrapper (`[--font-display:…]`); set the colour pairs on `:root` (and `[data-theme="dark"]` if they differ there). Load the face yourself (`next/font` or `@fontsource/*`).

**Display steps:** `type-display-hero` (fluid to 16vw, 0.92 leading) and `type-display-xl` (44px → 136px, 0.9 leading) sit above `type-display-1`; every display step breaks a long word rather than overflow a phone (`overflow-wrap: anywhere`, also inside flex and grid). **TextSequence** word masks keep 0.08em headroom above and to the sides, so tall caps and outline strokes aren't clipped.

**Page colour:** `--color-paper` and its three steps colour the page itself in the light theme; dark, soft and **Band** tones keep their own. Set the paper alone and the muted text, stronger rules, quiet fills and control edges are mixed from it; with none set, nothing changes. Surfaces (cards, fields, menus) stay white, so the ink must read on white too: a dark section is **Band** `tone="inverse"`, not a dark paper. WMDS doesn't style `<body>`, so add `className="bg-body text-fg"` to it. To colour one section or one page of a site, set the knobs on a wrapper that also has `data-theme="light"` (it derives the roles again). See **Foundations → Brand kit → Page colour**.

```css
:root {
  --color-paper: #f4ecd8;
  --color-on-paper: #2a1a12;
  --color-on-paper-muted: #5e4c3e;
  --color-paper-rule: #d9c9a6;
}
```

**Contrast:** every on-colour and muted step needs **4.5:1** on its colour. `npx wmds-check` reads the app's CSS and fails a hex pair under that (`brand-contrast`, an error). For the page colour it checks the ink and the muted text on the paper (the WMDS ink and the derived 72% step when you set the paper alone), and the ink on a white card. Pairs it can't resolve (a `var()` or `color-mix`) aren't checked, so check those yourself.

```css
/* brand.css — the reference client (Foundations → Brand kit → Theme a client) */
:root {
  --font-display: "Anton", Impact, sans-serif;
  --font-display-weight: 400;
  --font-display-tracking: 0;
  --font-display-case: uppercase;
  --text-display-hero-size: clamp(4rem, 17.5vw, 18rem);
  --color-brand-surface: #120d08;
  --color-on-brand-surface: #f3e3c3;
  --color-on-brand-surface-muted: #a89a80;
  --color-field: #e2522b;
  --color-on-field: #120d08;
}
```

Sections then use **Band** `tone="inverse"` / `"field"`: it re-skins everything inside and bleeds full width on the page's own columns (**Components → Band**).

### Brand override (`--color-primary`)

The **only** per-app color hook is the primary brand color. The WhatMatters default palette stays in **`src/theme/colors.css`**; an app overrides it by redefining the allowlisted tokens on `:root` (light) and `[data-theme="dark"]` (dark) in a stylesheet imported **after** `@thewhatmatters/wmds/styles.css`.

**Allowlist**

| Token | Required | Notes |
|-------|----------|-------|
| `--color-primary` | Yes | One light value on `:root`, one dark value on `[data-theme="dark"]`. |
| `--color-on-primary` | No | Ink on primary fills. Default `#fafafa` / `#fafaf8`; set it when your brand primary is light enough to fail contrast against near-white. |

Everything else is derived, so you set two values and every primary control follows:

- `--color-primary-hover` / `--color-primary-active` — `color-mix` of `--color-primary` (light darkens toward black; dark steps toward `--color-on-primary` on hover, so a dark primary lifts and a light one darkens).
- `--color-focus-ring` — `--color-primary` at 45% alpha (light); lifted toward white then 40% alpha (dark) so the ring stays visible on dark surfaces. In forced colours (Windows high contrast), where shadows are removed, `ring-focus-ring` and the status rings draw a 2px outline in the system's Highlight instead.

**Snippet — `brand.css`, imported after `styles.css`**

```tsx
// app entry
import "@thewhatmatters/wmds/styles.css";
import "./brand.css"; // must come after styles.css
```

```css
/* brand.css — keep unlayered so it wins the cascade against WMDS defaults */
:root {
  --color-primary: #7a2e8e;
  /* --color-on-primary: #ffffff;  optional */
}

[data-theme="dark"] {
  --color-primary: #c48ad4;
  /* --color-on-primary: #171717;  optional */
}
```

Rules:

- Import order matters — the override must load after `styles.css` (or after `@import "@thewhatmatters/wmds/theme.css"` if you configure Tailwind yourself). Do not wrap it in a `@layer`; WMDS defaults are unlayered author styles and a layered override would lose.
- Set both the light and the dark value. Leaving `[data-theme="dark"]` unset falls back to the WhatMatters dark primary, not to your light value.
- Check contrast for `--color-on-primary` on your primary and for `--color-primary` on `--color-body` in both themes.

**Not overridable per app** (beyond the Brand kit and Design knobs above): brand navy (`--color-brand` `#011272`, `--color-on-brand`, `--color-brand-outline`, `--color-brand-soft`, `--color-on-brand-hover`), accent (`--color-accent*`, `--color-on-accent`), status (`--color-error*`, `--color-success*`, `--color-warning*`, `--color-info*`), chart series, typography (`--font-*`, `--line-height-*`, `type-*`, except the Brand kit knobs), and grid (`--grid-*`, `--spacing`). Those roles are the shared WMDS contract — change them in `src/theme/`, rebuild, and bump the package. Do **not** fork component visuals with per-app utility overrides — extend WMDS via new variants/patterns in the design system repo.
