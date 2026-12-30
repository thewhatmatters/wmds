# WMDS — agent notes

- **Brand:** **WhatMatters** (joined) — never "What Matters" in copy or docs.
- **How this file works:** what every job needs is here. The rules for one component or one kind of task are in `docs/rules/`, listed under **Rules by topic**. Open the file that fits before you start, and one for each component you touch or compose.

## Safety

- **Releases, versions and the npm token:** see **Guardrails** and **Releases** below, before you publish, tag, or touch `version` or `CHANGELOG.md`.
- **Kit theme `soft`:** `[data-theme="soft"]` (warm paper; other apps use it, so leave its values alone); `paper` shares its block. Full rule: `docs/rules/theme-tokens.md`.
- **CopyField** holds keys: The value is never logged. Full rule: `docs/rules/form-fields.md`.
- **EmbedPlayer** can give a private link away: Never swap the iframe for a service's script player: a script reads the page's address itself and no policy stops it; and never set `referrerPolicy` to `unsafe-url`. Full rule: `docs/rules/media.md`.

## Rules by topic

By kind of task:

- Before you build or restyle any component or page, or change `src/theme/`: colours, dark mode, kit themes, type steps, grid, scroll fade, motion, icons (Lucide only), control sizes, breakpoints and touch targets (mobile-first), Paper mockups — read `docs/rules/theme-tokens.md`.
- Before you change how a component shows focus, or give it a fill, dot, bar, track, chosen state, shadow or chart mark (Windows high contrast): read `docs/rules/focus-and-forced-colors.md`.
- Before you change what an app imports, or work on `CONSUMING.md`, `skills/`, `bin/wmds-check.mjs` or `fixtures/next-consumer`: read `docs/rules/consuming-apps.md`.
- Before you add or change a page in `src/guides/` or a helper in `src/storybook/`, or write a page-level Pattern or a handoff prompt: read `docs/rules/guides.md`.
- When you look for the Storybook path of a shipped pattern, or the **AvatarGroup** and chart legend backlog: read `docs/rules/where-patterns-are.md`.

By component:

- Before you change or use **Button**, **IconButton**, **TextLink**, **FloatingActionButton**, **SkipLink**: read `docs/rules/buttons-and-links.md`.
- Before you change or use **Avatar**, **Kbd**, **Badge**, **Chip**, **SectionCaption**, **InlinePill**, **Status**: read `docs/rules/labels-and-status.md`.
- Before you change or use **DisplayControls**, **PageHeader**, **SiteNav**, **Breadcrumb**, **NavList**, **AppShell**, **Tab**, **StickyHeader**: read `docs/rules/navigation.md`.
- Before you change or use **FooterReveal**, **HeroTileStack**, **TextSequence**, **ScrollHorizontal**, **RiveHand**, **Band**, **HeroIntro**, a marketing page or a full-bleed section: read `docs/rules/marketing.md`.
- Before you change or use **PromptBar**, **ChatDock**, **Confetti**, **IntakeModal**, **PillGroup**, **IntakeForm**, **CalEmbed**, **IntakeConfirmation**, **StepProgress**, or a Start a project flow: read `docs/rules/chat-and-intake.md`.
- Before you change or use **Carousel**, **Media**, **EmbedPlayer**, **MapLink**, **VideoPlayer**, **QrCode**, or a moving background in any pattern or hero (no play or pause control): read `docs/rules/media.md`.
- Before you change or use **Table**, **TaskRows**, **Accordion**, **DescriptionList**, **PriceList**, **Testimonial**, **Steps**, **Prose**, **IndexList**, **LogView**: read `docs/rules/lists-and-text.md`.
- Before you change or use **LinkTile**, **TileGrid**, **FilterPanel**, **Resource detail** (the detail dialog and page of a grid tile): read `docs/rules/tiles-and-filters.md`.
- Before you change or use **Card**, **SelectableCard** (a stretched or footerless **Card.Body** is also in the Gotchas of `docs/rules/charts.md`): read `docs/rules/cards.md`.
- Before you change or use **Stat**: read `docs/rules/stat.md`.
- Before you change or use **Skeleton**, **Chart**, or debug a chart that has no height, a **SegmentedBar** state, or body-state chips in a Card story: read `docs/rules/charts.md`.
- Before you change or use **InlineEdit**, **Input**, **Search**, **CodeInput**, **ResendButton**, **TextArea**, **ErrorSummary**, **Field**, **ConnectionList**, **CopyField**: read `docs/rules/form-fields.md`.
- Before you change or use **SegmentedControl**, **ReorderList**, **Checkbox**, **Radio**, **RadioGroup**, **Switch**, **Slider**, **CheckboxGroup**: read `docs/rules/choices.md`.
- Before you change or use **Select**, **Combobox**, **Dropdown**, **MoreMenu**: read `docs/rules/menus-and-selects.md`.
- Before you change or use **Dialog**, **AlertDialog**, or a dialog's footer, unsaved guard or phone layout: read `docs/rules/dialog.md`.
- Before you change or use **Tooltip**, **Sheet**, **Popover**, **HoverCard**, **Panel** (for **Sheet**, also `docs/rules/dialog.md`): read `docs/rules/sheets-and-popovers.md`.
- Before you change or use **Notice**, **Toast**: read `docs/rules/messages.md`.

## Storybook-first

Long-form contracts for **FooterReveal**, **HeroTileStack**, **TextSequence**, **ScrollHorizontal**, **RiveHand**, **PromptBar**, **ChatDock**, and **AppShell** are in **`docs/component-contracts.md`**. Read that section before changing one of them.

- **Storybook** is the canonical catalog — **Start here → Guides → Foundations → Components → Contributing** (ADR-0026, amended 2026-10-03 and 2026-11-05). **Components** are A–Z (`Components/{Name}`); related exports share a family folder (`Components/{Family}/{Name}` — **Button**, **Card**, **Checkbox**, **Radio**). **Components → Overview** groups every export by category from **`src/storybook/componentCatalog.ts`**. **Guides** holds cross-component guidance. Product pages and flows (the WhatMatters site, PitchKit) live in their own apps, not in WMDS Storybook.
- **Authoring (WMDS repo):** **Pattern-first** — ship **components + props + Storybook examples**, not utility recipes for apps. Tailwind utilities belong **inside** `*Styles.ts` / component files. See **ADR-0004**.
- **Documentation voice:** Storybook component meta and **Pattern** stories describe **WMDS contracts only** — props, anatomy, composition, when to use. Do **not** link or name external design systems in Storybook docs or component bullets in `docs/rules/`. ADRs record decision history; agents and app engineers follow **Pattern — …** stories and **Best practices** sections.
- **Composition audit:** `src/lib/compositionAudit.ts` + hidden **Internal/Audits/Composition** test stories — static scan of molecules/organisms for hand-rolled affordances. **`compositionShellExceptions`** = approved molecule shells; **`openGaps`** + **`compositionTrackedOpenGaps`** must stay **empty** (CI fails otherwise). CI: `npm run validate:composition`.
- **Interaction tests:** hidden **Internal/Interactions/** stories (`tags: ['test', '!dev', '!autodocs']`) run with Playwright + Storybook Vitest; CI: `npm run test:interactions` (requires `npx playwright install chromium` locally once).
- **Layers:** Theme → **lib** → Components → Guides. Foundations = Storybook specimens only. Tailwind scan list = **`src/theme/sources.css`**. Package exports tracked in **`src/package.manifest.ts`**.
- The other entries of this section are in `docs/rules/` (see **Rules by topic**). `npm run docs:generate` builds `docs/components.md` from the component and token entries, so keep each one a single `- **Name:** …` line there.

## Components (atomic design)

Brad Frost tiers under **`src/components/`**:

| Tier | Path | Catalog placement | Export |
|------|------|-------------------|--------|
| Atoms | `atoms/{Name}/` | `Components/{Name}` or `Components/{Family}/{Name}` | Yes |
| Molecules | `molecules/{Name}/` | `Components/{Name}` or `Components/{Family}/{Name}` | Yes |
| Organisms | `organisms/{Name}/` | `Components/{Name}` or `Components/{Family}/{Name}` | Yes |
| Guidance pages | `src/guides/{Name}/` | `Guides/{Name}` | No |

**Import rules:** atoms ← molecules ← organisms ← guides. Molecules may compose other molecules (e.g. TaskRows + Chip). Atoms never import other components.

**Molecule composition:** Every visual affordance inside a molecule must **compose atoms** — not hand-rolled mini-controls. Leading icons → **`ButtonIcon`** / **`BadgeIcon`**. Dismiss / toolbar actions → **`IconButton`** (use **`inset`** inside chips). Counts on segments → **`BadgeSegmentCount`**. Status labels → **`Badge`**. Fields → **`Input`**. Primary/secondary actions → **`Button`**. Detail / settings rows → **`Button layout="row"`**. TaskRows detail actions → **`TaskRows.Detail variant="button"`** ( **Button** `size="xs"` ); tags → read-only **Chip** `size="xs"`. If an atom’s size or pattern doesn’t fit, **extend the atom** and its Storybook spec first — do not fork a one-off in the molecule (see **Chip** removable dismiss). The molecule keeps shell, layout, and state. Rule: **`.cursor/rules/wmds-atomic-composition.mdc`**. Gate: **`npm run validate:composition`**.

**Catalog** — see `src/package.manifest.ts` → `atomicExports`. Reclassify via ADR only. **Card** is a molecule (ADR-0005).

When adding a component: create its folder in the correct atomic tier, title its story `Components/{Name}` (or `Components/{Family}/{Name}` when it joins a family), add an entry with a category and one-line description to **`src/storybook/componentCatalog.ts`**, add it to the manifest, and export it from `src/index.ts` alphabetically within tier. Document **Usage → Anatomy → Best practices → Examples** — the story is the contract (ADR-0004).

**Storybook copy source:** Show code is **off by default** (`preview.tsx` + **`storyMetaDocsDefaults()`** on component meta). Only **Pattern — …** stories opt in via **`storyCopySource()`** / **`withStoryCopySource()`** — drop-in imports + JSX, never CSF. **Anatomy**, **Reference**, and meta Usage/Best-practices markdown do not get Show code.

## Guardrails

Rules from the 2026-10-03 audit. The check that enforces each one is in parentheses. Full record: **`docs/audits/2026-10-03.md`**.

- **Before pushing:** `npm run lint`, `npm run typecheck`, `npm run test:unit`, `npm run build`, and the story files you changed: `npm run test:interactions -- <story file>`. CI runs the first four and the full Storybook suite, plus `check:changelog`, `check:pack`, and a publish dry run.
- On this Mac, do not run the full Storybook suite; run only the story files you changed, and let CI on GitHub run the rest.
- **Stories and tests are type-checked.** `tsc -b` covers everything under `src/`, not only shipped code. (CI: Typecheck)
- **Story types:** `StoryObj<typeof meta>` when stories pass args. `StoryObj<typeof Component>` when stories supply required props in their own JSX. (Typecheck)
- **Hooks in a story `render` need a named function** — `render: function NameRender() { … }`, not an arrow. (Lint)
- **Description plus Show code:** `parameters: withStoryCopySource({ docs: { description } }, code)`. Spreading `...storyCopySource()` after a `docs` key drops the description. (Typecheck)
- **`typographyClass()` takes a role** (`ui-label`, `caption`, …), not a type-scale name (`label`, `supporting`). (Typecheck)
- **A pipe inside a Markdown table cell in a template literal is `\\|`.** A single backslash is dropped. (Lint)
- **New component:** add it to `src/package.manifest.ts` (one name per line, sorted within its tier, so two branches adding components touch different lines) and `src/index.ts` together. Every package a shipped module imports is a dependency or a peer dependency. (`npm run build` → `scripts/validate-manifest.mjs`)
- **Heavy or optional dependencies stay inside the component that needs them** (GSAP in **TextSequence**, Rive in **RiveHand**, visx in **Chart**) — never in shared `lib/` code. The package builds one module per source file so apps only load what they import.
- **Everything `dist/*.css` references ships in `dist`** — fonts and theme partials. (`validate-manifest.mjs`)
- **Accessibility violations fail story tests.** A story with a known violation is listed in the block at the end of its story file and in the audit record. Do not add to that list — fix the component, or raise it. (CI: Storybook tests)
- **Play functions:** do not assert on a counter the moment a state flips. Wait for the value to hold, with real time (`settledRockFrameCount`) — `waitFor` also re-runs on DOM mutations.
- **Unit tests do not use the network.** `vitest.setup.ts` holds runtime WASM requests.
- **Dependency ranges are pinned** — no `latest`.
- **Every change apps can see gets a release note in `changes/<topic>.md`** — never `CHANGELOG.md` or `version` in `package.json` on a feature branch. The note has `bump: patch` (or `minor` for anything that breaks an app while the major is `0`), what changed, and the exact steps an app takes under **Consumer actions** (or **None.**). Name any **Pattern — …** whose Show code changed so apps re-copy it. See **Releases** below. (CI: Changelog → `npm run check:changelog` checks each note)
- **Package docs are generated.** After changing a story's Show code, a story title, the catalog, the manifest, or a component bullet in `docs/rules/`, run `npm run docs:generate` and commit `docs/patterns/`, `docs/exports.json`, and `docs/components.md`. Never edit those by hand. (CI: Package docs → `npm run check:docs`)
- **Show code compiles in a consumer app.** Pasted unchanged into Next 16 + React 19 + strict TypeScript + `eslint-config-next`, every Pattern passes `tsc` and `eslint --max-warnings 0`. That means: a complete module (imports + an **exported** component, never a bare JSX fragment), app data and callbacks as **typed props** (WMDS types such as `ChartCartesianPoint`, `SelectOption`), no placeholders (`…`, `/* toggle */`, empty `{}` attributes), no unused imports or variables, every WMDS import actually exported by the package, and `&apos;` for apostrophes in JSX text. Plain `<img>` is allowed. (CI: Show code in a Next app → `npm run check:show-code`, fixture in `fixtures/next-consumer`)
- **The tarball is checked.** A new export path or shipped asset goes in `package.json` → `files` / `exports` and in the required list in `scripts/check-pack.mjs`. Sources, stories, tests, decision records, and the Rive WASM never ship. (CI: Package contents → `npm run check:pack`)
- **Consumer skills live in `skills/<name>/SKILL.md`** (`use-wmds`, `upgrade-wmds`, `report-wmds-gap`) and install into apps with `npx skills add 'thewhatmatters/wmds#v<version>' …`. Frontmatter `name` matches the folder; `description` says when to use the skill. Update them when a rule they quote changes (props vs utilities, Consumer actions, the pattern header, the PR checklist). Contributor-only skills stay in `.cursor/skills/`.
- **`bin/wmds-check.mjs` ships to apps** (`npx wmds-check`). It finds a pasted pattern by its header comment, which may sit under a `"use client"` directive; apps keep the header first and the directive below it. When a rule it enforces changes here or in `docs/rules/` (raw controls, layout-only `className`, tokens, pasted-pattern headers), update the check and `src/lib/wmdsCheck.test.ts` with it. (CI: Unit tests)
- **Releases publish from CI only**, from a `v<version>` tag, through `.github/workflows/release.yml` with npm trusted publishing. Never run `npm publish` locally (the one exception is the owner's first publish in **`docs/releasing.md`**) and never add an npm token to the repo.

## Releases

Two branches open at once used to both bump `package.json`, add a top `CHANGELOG.md` entry and edit the manifest, so whichever merged second conflicted (Randy, 2026-10-30). The way of working:

**Who may release:** Beast merges a release and pushes its tag after Psylocke and Wolverine passed that exact commit. A release with only repairs needs a yes from Cyclops, everything else a yes from Randy, unless it only builds an approved design.

1. **Feature branches never touch the version or `CHANGELOG.md`.** Each adds its release note as its own file, `changes/<topic>.md` (format in `changes/README.md`): a `bump` (`patch` / `minor`), what changed for apps, and **Consumer actions**. Two branches never edit the same lines.
2. **Releasing is its own step, after features merge.** One branch and one review card, **Release 0.x.y**: `npm run release:prepare` (or `-- 0.x.y` to name the version) folds every `changes/*.md` into one new top `CHANGELOG.md` entry, bumps `package.json` and `package-lock.json` once (the largest bump among the notes), and deletes the notes. Then `npm run docs:generate` (docs carry the version) and the checks. One release can carry several components. After that branch merges, tag it (`docs/releasing.md`).
3. **Manifest:** each component on its own line in `src/package.manifest.ts`, sorted within its tier (unit test: `manifestFormat.test.ts`).
4. **A card that still conflicts after another merge:** bring `main` in, keep everything `main` already released (its version and `CHANGELOG.md` entries stay as they are), take the next free version if the branch is a release, and commit on the same branch. Cadre sends the card back automatically when this happens.

<!-- wire-vault:start -->
## Knowledge vault — project layer

This project's durable knowledge (overview, decisions, gotchas) lives in the
cross-project vault at `~/Documents/OBSDN/projects/wmds/`
(default vault: `~/Documents/OBSDN`).

- **Read first:** before re-deriving an architecture decision or re-debugging
  a non-obvious issue, check `projects/wmds/index.md` there.
- **Write path:** durable insights go through `/claude-vault-curate` (gated) —
  never write vault articles directly.
<!-- wire-vault:end -->
