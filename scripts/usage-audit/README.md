# WMDS usage audit

Where WMDS components and wmds-patterns patterns are used across the projects on this Mac, what looks unused, duplicated or deprecated, and how WMDS lines up with shadcn/ui. A report: it changes nothing in WMDS or in any project it scans.

Two steps:

1. **`audit.mjs`** scans the projects and writes one JSON file.
2. **`render.mjs`** turns that JSON into one self-contained HTML page (inline CSS and JS, no network), merging in the keep / merge / deprecate proposals from `proposals.json`.

## Monthly run

From the root of a WMDS checkout on `main`:

```sh
node scripts/usage-audit/audit.mjs --out ~/.orca/bots/lead-engineer/files/wmds-audit/wmds-usage.json && node scripts/usage-audit/render.mjs --in ~/.orca/bots/lead-engineer/files/wmds-audit/wmds-usage.json --out ~/.orca/bots/lead-engineer/files/wmds-audit/wmds-usage.html
```

Nothing needs pulling first: each git project is fetched and read at its origin default branch, whatever is checked out. It needs the network and git access to each repo; a project whose fetch fails is read on disk instead, and the page says so.

Then read the **Flagged** table for `not reviewed` rows and add a proposal for each to `proposals.json` (a PR, like any change here). Generated output is not committed.

## Files

| File | What it is |
| --- | --- |
| `audit.mjs` | Scan → JSON. Flags below. |
| `render.mjs` | JSON → HTML. Reads the colour roles from `src/theme/colors.css`, so the page looks like WMDS in light and dark (`prefers-color-scheme`). |
| `config.json` | Projects to scan, the package names WMDS goes by, where wmds-patterns lives, where to look for more projects. |
| `proposals.json` | Keep / merge / deprecate per flag id, with a one-line reason. A judgement, written by hand; a flag missing here renders as `not reviewed`. |
| `shadcn-aliases.json` | Which WMDS component does a shadcn/ui component's job under another name. A judgement. |
| `shadcn-snapshot.json` | The shadcn/ui list, parts and variants as last fetched; used when the network is off. Dated. |
| `lib/` | `inventory` (WMDS exports via the TypeScript checker), `source` (fetch + read origin's default branch, or on disk), `scan` (one project, TypeScript parser only), `analyze` (roll-up, flags, shadcn compare), `patterns`, `git`, `shadcn`, `time`. |

Tests: `src/lib/usageAudit.test.ts` (scanner on a tiny fixture, reading origin's default branch from throwaway git repos and each fallback, the Central-time formatting across both daylight-saving switches, render determinism and no network references). They run with `npm run test:unit`.

## Flags

| Flag | Meaning |
| --- | --- |
| `--out <file>` | Required. Where the JSON goes. |
| `--config <file>` | Another config (default `config.json` here). |
| `--project <path>` | Scan only this project (repeatable); replaces the config list and turns discovery off. |
| `--no-discover` | Don't look under `discover.roots` for more projects. |
| `--on-disk` | Read every project as its folder is on disk, with no fetch. |
| `--offline` | Don't fetch shadcn; use the snapshot. (Git fetches still run; a failed one falls back to on disk.) |
| `--update-shadcn-snapshot` | After a live fetch, rewrite `shadcn-snapshot.json`. |

`render.mjs` takes `--in <file.json> --out <file.html> [--proposals <file>]`. The same JSON always renders the same bytes.

## How it works

**WMDS inventory.** Every export of `src/index.ts`, resolved with the TypeScript checker to the folder it comes from (`src/components/<tier>/<Name>/`): that folder is the component. Component names and tiers come from `src/package.manifest.ts`, category and summary from `docs/exports.json`. Compound parts are read from `Object.assign(Root, { Header, … })` and object literals (`Dropdown = { Menu, Item }`), nested ones dotted (`Chart.Cartesian.Area`). Props are those declared in WMDS source (inherited HTML attributes are left out), with string-literal values. `@deprecated` JSDoc on an export or a prop (one level into an object prop, `labels.close`) marks it deprecated. `addedIn` is the oldest CHANGELOG entry that says `**Name** (new)`; `composedBy` lists the components whose source imports it.

**Projects.** The config list, plus any folder under `discover.roots` (to `maxDepth`) whose `package.json` depends on one of `packageNames`. A project is a git checkout; worktrees and clones that share a git directory with one already listed are skipped, and so is the WMDS repo itself. Discovery looks at the folders on disk; what is read is decided per project (`lib/source.mjs`):

- **Remote (default).** `git fetch --no-tags origin` (remote-tracking refs only), then the commit of `origin/HEAD`, else `origin/main`, else `origin/master`, is extracted with `git archive` into a temp folder that the run deletes at the end. No pull, checkout, reset or `remote set-head`; the working tree, index and local branches are untouched. The WMDS dependency and resolved version come from that commit's `package.json` and `package-lock.json`; last-touched dates from `git log` at that commit. The JSON records the ref and commit read and how far the local checkout is behind or ahead of it (`scannedFrom`), and a note says the same.
- **On disk.** With `--on-disk`, or automatically, with the reason in `scannedFrom.reason`, a note and a bold line on the page, when the folder isn't a git repo (wmds-previews), has no `origin`, the fetch fails (offline, no access), no default branch resolves, or the archive can't be read. The run still finishes.

wmds-patterns' patterns are read from the same commit as its project row, so the pattern count is what's merged on its origin default branch.

**Scan.** Source files (`.ts .tsx .js .jsx .mjs .cjs .mts .cts`), skipping `node_modules`, build output (`.next`, `dist`, `build`, `out`, …) and any nested folder with its own `.git` (a worktree or submodule). Parsed with the TypeScript parser, no type checker. Counted:

- `import { X } from "<package>"` under any name in `packageNames`, renamed (`X as Y`) and namespace (`* as W` → `W.X`) imports;
- `const { X } = await import("<package>")`;
- re-export hubs: a file that re-exports from the package (`export { X } from`, `export *`, or import-then-`export { X }`), followed through relative paths and tsconfig/jsconfig `paths`, hub to hub;
- per file and export: `imports` (import specifiers), `jsx` (elements, `<Card.Header>` included), `refs` (other references to the binding); per part, the JSX elements;
- deprecated props passed on a WMDS element.

A name counts only when that file imports it from the package (directly or through a hub): a local or third-party component of the same name, a comment or a string doesn't. A component counts once per file however many of its exports the file uses. **Last touched** is the latest commit date (`git log -1`) of a file that uses it, per project; `null` for a file git has never committed.

**Patterns.** One per `patterns/<type>/<variant>/` in wmds-patterns, named by its `<Name>.tsx`. A project marked `"preview": true` in `config.json` (a gallery or preview harness, such as wmds-previews) renders patterns to look at them: where a pattern appears there is listed (`previews` in its usage row, "preview only" on the page) but isn't a copy. Any other project outside wmds-patterns uses a pattern when a file carries the Copy code header (`WMDS pattern: <type>/<variant>`), defines a function, const or class with the pattern's name, or renders it as JSX. The patterns' own WMDS components come from scanning wmds-patterns.

**Flags** (each has a stable `id`, which `proposals.json` keys on):

| Type | Id | When |
| --- | --- | --- |
| `deprecated-used` | `deprecated-used:<export>` / `deprecated-used:<Tag>.<prop>` | A deprecated export is imported, or a deprecated prop is passed, anywhere. |
| `near-duplicate` | `near-duplicate:<A>+<B>` | Candidates only. Points: props overlap 2 (3 when very close), shared name word 1, same catalog category 1, summary words overlap 1 (same category only); 2 points makes a candidate. Conventions (props on more than 10% of components: `label`, `status`, `size`…) and generic props are left out of the props overlap; a family layer that contains and composes the other (`CheckboxGroup` → `Checkbox`) is skipped. Thresholds are in the JSON (`heuristics.nearDuplicate`). |
| `unused` | `unused:component:<Name>` / `unused:pattern:<type>/<variant>` | No file in any scanned project. The detail says what builds it in and the version it was added in. |
| `unused-in-apps` | `unused-in-apps:component:<Name>` | Used only in wmds-patterns. |
| `used-once` | `used-once:<kind>:<name>` | Exactly one file across all projects. |

**shadcn.** The list is read from `https://ui.shadcn.com/docs/components` at run time; parts (exported names) and variants (`cva` `variants`) from each component's public registry item (`/r/styles/base-nova/<slug>.json`, then `new-york-v4`). If the list can't be fetched the snapshot is used and the JSON says so. Every WMDS name the section cites must resolve to a component row, a declared part (`DropdownMenu` → `Dropdown.Menu`) or another export of a component's module (`AlertDialog` → Dialog, `ChipFilterGroup` → Chip); the report links each to its row, and the audit stops with an error on a name that resolves to none (a stale alias). Match: `yes` (a WMDS component or export with the same name), `different name` (same word in other casing, or an alias in `shadcn-aliases.json`), `partial` (an alias marked partial), `missing`. Parts are compared after stripping the component's own name (`CardHeader` ↔ `Card.Header`); variants compare each `cva` key with a WMDS prop of the same name or, failing that, the WMDS string-literal prop sharing the most values (`variant` ↔ `role` on Button).

**Versions.** What a project resolves WMDS to comes from the lockfile of the nearest folder with a package.json that depends on WMDS (a repo can hold several apps with their own pins; they are listed as `wmdsPackages`). A git pin is labelled by its commit and the releases around it (`git 7515025b: after 0.5.0, released in 0.6.0`), because the lockfile carries the package.json `version` at that commit, which only moves at a release; a `file:` tarball names the file. **Version check** (`versionChecks`, and a section on the page): a component counted as used where that WMDS doesn't have it yet — for a git pin, its folder isn't in the pinned commit; otherwise its first release (`addedIn`) is newer than the resolved version. A note for a human: a false match or a pre-release build.

### What it doesn't see

- `require()`, imports whose path is built at run time, MDX, and CSS-only use (`@import "@thewhatmatters/wmds/theme.css"`).
- A component reaching a file through props, context or a local wrapper that renames it (the wrapper's own file is counted, its callers aren't).
- A pasted pattern whose header was removed and whose component was renamed.
- Projects that aren't on this Mac, and branches other than the origin default (open PRs, local work).
- Jobs that overlap without sharing props, words or a category (Meter and Progress, Notice and Toast): near-duplicates are candidates from a heuristic, not a full list.

## JSON schema (`schemaVersion: 1`)

Arrays are sorted (by name, id, slug or file) and object keys are written in a fixed order, so a monthly diff shows only what changed. Paths under the home folder are written with `~`.

```text
{
  schemaVersion: 1,
  generatedAt: ISO time, UTC,
  wmds: { package, version, root, branch, commit },
  projects: [{
    name, path, kind: "app" | "patterns", preview, source: "config" | "discovered", scanned,
    scannedFrom: { mode: "remote" | "on-disk", ref, commit, commitDate, reason,
                   local: { branch, commit, behind, ahead } | null } | null,
    git: { branch | null, detached, defaultBranch, onDefaultBranch, commit, commitDate, modifiedFiles,
           } | null,                                    // the local checkout
    wmdsDependency: { name, range } | null,      // from package.json
    wmdsInstalled: { version, from, commit, afterRelease?, firstRelease?, label } | null,  // lockfile or node_modules
    wmdsPackages: [{ dir, installed }],          // apps inside the project with their own WMDS pin
    filesScanned, filesUsingWmds,
    reexportHubs: [{ file, names: string[] | "*" }],
    subpathImports: string[],                    // "/styles.css" etc. imported from JS
    unknownNames: { name: fileCount }            // imported but not exported by this WMDS version
  }],
  inventory: {
    components: [{ name, tier, category, summary, storybookTitle, addedIn, composedBy[],
                   exports: [{ name, kind: "component" | "helper" | "type", deprecated, deprecatedNote }],
                   parts[], composes[], deprecatedProps: [{ on, prop, note }],
                   props: [{ name, values[], deprecated }] }],
    utilities: [{ name, kind, deprecated, deprecatedNote, module }],
    planned: string[]
  },
  patterns: [{ id, name, file, title, status, components[] }],
  usage: [{                                       // one row per item, sorted by kind:name
    kind: "component" | "export" | "part" | "utility" | "pattern", name, component?,
    projects: { <project>: { files, imports, jsx, refs, lastTouched, fileList[] } },
    previews?: { <preview project>: file[] },     // patterns only: shown, not copied
    totals: { projects, files, imports, jsx, refs }
  }],
  flags: [{ id, type, kind, items[], detail, score?, signals? }],
  versionChecks: string[],                        // used where the resolved WMDS predates it
  heuristics: { nearDuplicate: { …thresholds }, notes[] },
  shadcn: {
    source: "live" | "snapshot", fetchedAt, url, snapshotDate,
    rows: [{ slug, label, shadcnName, match, wmds[], note,
             wmdsRefs: [{ name, component, relation: "component" | "part" | "export", part }],
             grouping: { wmdsTitle, sameName, note } | null,
             parts: { shadcn[], wmds[], same[], shadcnOnly[], wmdsOnly[] } | null,
             variants: [{ shadcnKey, wmdsProp, sameName, shared[], shadcnOnly[], wmdsOnly[] }] | null }],
    wmdsOnly: [{ name, category, summary }]
  } | null,
  notes: string[]
}
```

Bump `schemaVersion` when a field is renamed or removed; adding a field doesn't need it.
