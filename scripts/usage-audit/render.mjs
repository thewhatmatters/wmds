#!/usr/bin/env node
/**
 * Renders the usage-audit JSON as one self-contained HTML page: inline CSS (WMDS colour roles read
 * from src/theme/colors.css) and inline JS, no external request of any kind. Same JSON in, same
 * bytes out: nothing here reads the clock.
 *
 *   node scripts/usage-audit/render.mjs --in <file.json> --out <file.html> [--proposals <file.json>]
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatCentral } from "./lib/time.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

const esc = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** The light (:root) and dark role blocks of colors.css, as plain custom properties. */
export function themeTokens(colorsCss) {
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
  const css = strip(colorsCss);
  const block = (selectorEnd) => {
    const at = css.indexOf(selectorEnd);
    if (at === -1) return "";
    const open = css.indexOf("{", at);
    const close = css.indexOf("}", open);
    return css
      .slice(open + 1, close)
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .join("\n  ");
  };
  const light = block('[data-theme="light"] {');
  const dark = block('[data-theme="dark"] {');
  return `:root {\n  ${light}\n}\n@media (prefers-color-scheme: dark) {\n  :root {\n  ${dark}\n  }\n}`;
}

const day = (iso) => (iso ? iso.slice(0, 10) : "—");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function table({ id, caption, columns, rows, rowIds = [], filter = true, sortable = true }) {
  const head = columns
    .map((c, i) => {
      const label = esc(c.label);
      const inner = sortable && c.sort !== false
        ? `<button type="button" class="sort" data-col="${i}" data-type="${c.numeric ? "num" : "text"}">${label}<span class="arrow" aria-hidden="true"></span></button>`
        : label;
      return `<th scope="col"${c.numeric ? ' class="num"' : ""}>${inner}</th>`;
    })
    .join("");
  const body = rows
    .map((r, rowIndex) => `<tr${rowIds[rowIndex] ? ` id="${esc(rowIds[rowIndex])}"` : ""}>${r.map((cell, i) => {
      const c = columns[i];
      const sortKey = typeof cell === "object" && cell !== null ? cell.sort : cell;
      const html = typeof cell === "object" && cell !== null ? cell.html : esc(cell);
      const tag = i === 0 ? 'th scope="row"' : "td";
      const close = i === 0 ? "th" : "td";
      return `<${tag}${c.numeric ? ' class="num"' : ""} data-sort="${esc(sortKey)}">${html}</${close}>`;
    }).join("")}</tr>`)
    .join("\n");
  const filterHtml = filter
    ? `<div class="filter"><label for="${id}-filter">Filter ${esc(caption.charAt(0).toLowerCase() + caption.slice(1))}</label><input id="${id}-filter" type="search" data-table="${id}" autocomplete="off" spellcheck="false"><span class="count" data-count-for="${id}" aria-live="polite"></span></div>`
    : "";
  return `${filterHtml}<div class="table-wrap" role="region" aria-labelledby="${id}-caption" tabindex="0"><table id="${id}"><caption id="${id}-caption">${esc(caption)}</caption><thead><tr>${head}</tr></thead><tbody>\n${body}\n</tbody></table></div>`;
}

function projectCell(entry) {
  if (!entry) return { html: '<span class="none">—</span>', sort: 0 };
  return {
    html: `<span class="n">${entry.files}</span> ${entry.files === 1 ? "file" : "files"}<br><span class="sub nowrap">${entry.jsx} JSX · ${day(entry.lastTouched)}</span>`,
    sort: entry.files,
  };
}

const componentLink = (name) => `<a href="#component-${esc(name)}">${esc(name)}</a>`;

/** A WMDS name in the shadcn table, linked to its row in the Components table. */
function wmdsRefHtml(ref) {
  if (ref.relation === "component") return `<a href="#component-${esc(ref.name)}"><code>${esc(ref.name)}</code></a>`;
  if (ref.relation === "part") {
    const how = ref.part === ref.name ? "" : ` (<code>${esc(ref.part)}</code>)`;
    return `<code>${esc(ref.name)}</code> <span class="sub">part of ${componentLink(ref.component)}${how}</span>`;
  }
  if (ref.relation === "export") return `<code>${esc(ref.name)}</code> <span class="sub">part of ${componentLink(ref.component)} (exported from its module)</span>`;
  return `<code>${esc(ref.name)}</code> <span class="sub">not in the inventory</span>`;
}

const proposalBadge = (p) => `<span class="badge ${esc(p.replace(/ /g, "-"))}">${esc(p)}</span>`;

export function renderHtml(data, { proposals = {}, tokensCss = "" } = {}) {
  const refreshed = formatCentral(data.generatedAt);
  const usage = data.usage;
  const components = usage.filter((u) => u.kind === "component");
  const parts = usage.filter((u) => u.kind === "part");
  const patterns = usage.filter((u) => u.kind === "pattern");
  const utilities = usage.filter((u) => u.kind === "utility");
  const usedProjects = data.projects.filter((p) => p.filesUsingWmds > 0 || usage.some((u) => u.projects[p.name])).map((p) => p.name);
  const inv = new Map(data.inventory.components.map((c) => [c.name, c]));
  const patternMeta = new Map(data.patterns.map((p) => [p.id, p]));
  const flags = data.flags;
  const counts = (type) => flags.filter((f) => f.type === type).length;
  const reviewed = flags.map((f) => ({ ...f, review: proposals[f.id] ?? { proposal: "not reviewed", reason: "" } }));
  const byProposal = (p) => reviewed.filter((f) => f.review.proposal === p).length;

  const latest = (u) => Object.values(u.projects).map((p) => p.lastTouched).filter(Boolean).sort().at(-1) ?? null;

  const componentRows = components.map((u) => {
    const c = inv.get(u.name);
    return [
      { html: `<code>${esc(u.name)}</code>`, sort: u.name },
      c?.tier ?? "",
      c?.category ?? "",
      { html: String(u.totals.projects), sort: u.totals.projects },
      { html: String(u.totals.files), sort: u.totals.files },
      { html: String(u.totals.imports), sort: u.totals.imports },
      { html: String(u.totals.jsx), sort: u.totals.jsx },
      { html: day(latest(u)), sort: latest(u) ?? "" },
      ...usedProjects.map((p) => projectCell(u.projects[p])),
    ];
  });
  const projectColumns = usedProjects.map((p) => ({ label: p, numeric: true }));

  const flagRows = reviewed.map((f) => [
    { html: `<code>${esc(f.items.join(" + "))}</code><br><span class="sub">${esc(f.id)}</span>`, sort: f.items.join(" ") },
    f.type,
    f.kind,
    f.detail,
    { html: proposalBadge(f.review.proposal), sort: f.review.proposal },
    f.review.reason,
  ]);

  const partRows = parts.map((u) => [
    { html: `<code>${esc(u.name)}</code>`, sort: u.name },
    u.component,
    { html: String(u.totals.files), sort: u.totals.files },
    { html: String(u.totals.jsx), sort: u.totals.jsx },
    Object.keys(u.projects).join(", ") || "—",
  ]);

  const patternRows = patterns.map((u) => {
    const meta = patternMeta.get(u.name);
    return [
      { html: `<code>${esc(u.name)}</code><br><span class="sub">${esc(meta?.title ?? "")}</span>`, sort: u.name },
      meta?.status ?? "",
      meta?.components?.join(", ") || "—",
      { html: String(u.totals.projects), sort: u.totals.projects },
      { html: String(u.totals.files), sort: u.totals.files },
      [
        ...Object.entries(u.projects).map(([p, e]) => `${p} (${e.fileList.join(", ")})`),
        ...Object.entries(u.previews ?? {}).map(([p, files]) => `preview only: ${p} (${files.join(", ")})`),
      ].join("; ") || "—",
      { html: day(latest(u)), sort: latest(u) ?? "" },
    ];
  });

  const utilityRows = utilities.map((u) => [
    { html: `<code>${esc(u.name)}</code>`, sort: u.name },
    { html: String(u.totals.files), sort: u.totals.files },
    Object.keys(u.projects).join(", ") || "—",
  ]);

  const shadcn = data.shadcn;
  const listOr = (xs) => (xs?.length ? xs.join(", ") : "—");
  const shadcnRows = (shadcn?.rows ?? []).map((r) => {
    const partsText = r.parts
      ? `Same: ${listOr(r.parts.same)}. shadcn only: ${listOr(r.parts.shadcnOnly)}. WMDS only: ${listOr(r.parts.wmdsOnly)}.`
      : "—";
    const variantsText = r.variants
      ? r.variants
          .map((v) =>
            v.wmdsProp
              ? `${v.shadcnKey} → ${v.sameName ? "" : "WMDS "}${v.wmdsProp}${v.sameName ? " (same name)" : ""}: shared ${listOr(v.shared)}; shadcn only ${listOr(v.shadcnOnly)}; WMDS only ${listOr(v.wmdsOnly)}`
              : `${v.shadcnKey} (${listOr(v.shadcnOnly)}): no WMDS prop`,
          )
          .join(". ")
      : "—";
    return [
      { html: `<code>${esc(r.shadcnName)}</code><br><span class="sub">${esc(r.slug)}</span>`, sort: r.slug },
      { html: `<span class="badge match-${esc(r.match.replace(/ /g, "-"))}">${esc(r.match)}</span>`, sort: r.match },
      { html: (r.wmdsRefs ?? []).length ? r.wmdsRefs.map(wmdsRefHtml).join("<br>") : "—", sort: r.wmds.join(" ") },
      r.grouping ? `${r.grouping.wmdsTitle ?? "—"}${r.grouping.note ? `. ${r.grouping.note}` : ""}` : "—",
      partsText,
      variantsText,
      r.note || "—",
    ];
  });

  const scannedCell = (p) => {
    const f = p.scannedFrom;
    if (!f) return { html: "not scanned", sort: "" };
    if (f.mode === "remote") {
      return { html: `<code>${esc(f.ref)}</code> at <code>${esc(f.commit.slice(0, 10))}</code><br><span class="sub">${esc(day(f.commitDate))}</span>`, sort: f.ref };
    }
    return { html: `<strong>on disk</strong><br><span class="sub">${esc(f.reason)}</span>`, sort: "on disk" };
  };
  const localCell = (p) => {
    const l = p.scannedFrom?.local;
    if (l) {
      const drift = l.behind || l.ahead ? `${l.behind} behind, ${l.ahead} ahead` : "in step";
      return { html: `${esc(l.branch ?? "detached HEAD")} at <code>${esc(l.commit.slice(0, 7))}</code><br><span class="sub">${esc(drift)}</span>`, sort: l.behind };
    }
    if (p.git?.commit) return { html: `${esc(p.git.branch ?? "detached HEAD")} at <code>${esc(p.git.commit.slice(0, 7))}</code>`, sort: -1 };
    return { html: "—", sort: -1 };
  };
  const projectRows = data.projects.map((p) => [
    { html: `${esc(p.name)}<br><span class="sub">${esc(p.path)}</span>`, sort: p.name },
    p.kind,
    scannedCell(p),
    localCell(p),
    `${p.wmdsDependency ? `${p.wmdsDependency.name} ${p.wmdsDependency.range}${p.wmdsInstalled ? ` (resolves to ${p.wmdsInstalled.label ?? p.wmdsInstalled.version})` : ""}` : "—"}${(p.wmdsPackages ?? []).length ? `. Apps inside with their own pin: ${p.wmdsPackages.map((x) => `${x.dir} ${x.installed?.label ?? "?"}`).join(", ")}` : ""}`,
    { html: String(p.filesScanned), sort: p.filesScanned },
    { html: String(p.filesUsingWmds), sort: p.filesUsingWmds },
    p.reexportHubs.length ? p.reexportHubs.map((h) => h.file).join(", ") : "—",
  ]);
  const onDisk = data.projects.filter((p) => p.scannedFrom?.mode === "on-disk");

  const usedCount = components.filter((u) => u.totals.files > 0).length;
  const appNames = new Set(data.projects.filter((p) => p.kind === "app").map((p) => p.name));
  const appUsed = components.filter((u) => Object.keys(u.projects).some((p) => appNames.has(p))).length;
  const patternsUsed = patterns.filter((u) => u.totals.files > 0).length;
  const scanned = data.projects.filter((p) => p.scanned).length;
  const withWmds = data.projects.filter((p) => p.filesUsingWmds > 0).length;

  const stat = (value, label) => `<div class="stat"><span class="value">${esc(value)}</span><span class="label">${esc(label)}</span></div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>WMDS usage audit</title>
<style>
${tokensCss}
:root {
  --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --radius-surface: 16px;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--color-background-body); color: var(--color-text-primary); font: 16px/24px var(--font-sans); }
.page { max-width: 90rem; margin: 0 auto; padding: 32px 16px 96px; }
@media (min-width: 768px) { .page { padding: 48px 32px 128px; } }
h1 { font-size: clamp(2rem, 1.4rem + 2.5vw, 3.5rem); line-height: 1.05; letter-spacing: -0.02em; font-weight: 600; margin: 0 0 12px; }
h2 { font-size: 1.5rem; line-height: 2rem; font-weight: 600; letter-spacing: -0.01em; margin: 56px 0 8px; padding-top: 16px; border-top: 1px solid var(--color-border-emphasized); }
h3 { font-size: 1.125rem; line-height: 1.75rem; font-weight: 600; margin: 32px 0 8px; }
p { margin: 0 0 12px; max-width: 46rem; }
.refreshed { font-weight: 700; margin-bottom: 8px; }
.lede, .sub, .note { color: var(--color-text-secondary); }
.sub { font-size: 12px; line-height: 16px; }
code { font: 13px/20px var(--font-mono); }
p code, li code { overflow-wrap: anywhere; }
td code, th code { white-space: nowrap; }
.nowrap { white-space: nowrap; }
a { color: inherit; text-underline-offset: 3px; }
a:focus-visible, button:focus-visible, input:focus-visible, .table-wrap:focus-visible, summary:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }
nav ul { list-style: none; padding: 0; margin: 16px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 9999px; background: var(--color-background-surface); box-shadow: var(--shadow-soft-card); text-decoration: none; font-size: 14px; }
.stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin: 24px 0; }
@media (min-width: 768px) { .stats { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.stat { background: var(--color-background-surface); border-radius: var(--radius-surface); box-shadow: var(--shadow-soft-card); padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.stat .value { font-size: 2rem; line-height: 2.5rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.stat .label { font-size: 13px; line-height: 18px; color: var(--color-text-secondary); }
.filter { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin: 16px 0 8px; }
.filter label { font-size: 14px; color: var(--color-text-secondary); }
.filter input { min-height: 44px; min-width: 0; flex: 1 1 14rem; max-width: 24rem; padding: 0 16px; border-radius: 9999px; border: 1px solid var(--color-border-control); background: var(--color-background-surface); color: inherit; font: inherit; }
.filter .count { font-size: 13px; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.table-wrap { overflow-x: auto; background: var(--color-background-surface); border-radius: var(--radius-surface); box-shadow: var(--shadow-soft-card); }
table { border-collapse: collapse; width: 100%; font-size: 14px; line-height: 20px; }
caption { text-align: start; padding: 12px 16px; font-weight: 600; color: var(--color-text-secondary); font-size: 13px; }
th, td { padding: 10px 12px; text-align: start; vertical-align: top; border-top: 1px solid var(--color-border-emphasized); }
thead th { vertical-align: bottom; border-top: 0; font-size: 12px; line-height: 16px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--color-text-secondary); font-weight: 600; white-space: nowrap; position: sticky; top: 0; background: var(--color-background-surface); }
tbody th { font-weight: 500; }
td.num, th.num { text-align: end; font-variant-numeric: tabular-nums; }
td { min-width: 6rem; }
td:nth-child(n+4) { max-width: 32rem; }
.n { font-weight: 600; }
.none { color: var(--color-text-disabled); }
button.sort { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; min-height: 32px; }
button.sort .arrow::after { content: "↕"; opacity: 0.4; }
th[aria-sort="ascending"] .arrow::after { content: "↑"; opacity: 1; }
th[aria-sort="descending"] .arrow::after { content: "↓"; opacity: 1; }
.badge { display: inline-block; padding: 2px 10px; border-radius: 9999px; font-size: 12px; line-height: 20px; font-weight: 600; white-space: nowrap; background: var(--color-accent-muted); color: var(--color-text-primary); }
.badge.keep, .badge.match-yes { background: var(--color-success-muted); color: var(--color-text-primary); }
.badge.merge, .badge.match-different-name, .badge.match-partial { background: var(--color-info-muted); color: var(--color-text-primary); }
.badge.deprecate, .badge.match-missing { background: var(--color-warning-muted); color: var(--color-text-primary); }
.badge.not-reviewed { background: var(--color-error-muted); color: var(--color-text-primary); }
details { margin: 16px 0; }
summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; font-weight: 600; }
ul.plain { padding-left: 20px; max-width: 46rem; }
ul.plain li { margin: 4px 0; }
tr[hidden] { display: none; }
tbody tr:target { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; }
</style>
</head>
<body>
<main class="page">
<h1>WMDS usage audit</h1>
<p class="refreshed">Last refreshed ${esc(refreshed)} · updated monthly</p>
<p class="lede">Where ${esc(data.wmds.package)} ${esc(data.wmds.version)} (commit <code>${esc((data.wmds.commit ?? "").slice(0, 10))}</code>) and the wmds-patterns patterns are used across ${plural(scanned, "local project")}, ${onDisk.length === scanned ? "each read as it is on disk" : `each read at its origin default branch${onDisk.length ? ` (${onDisk.map((p) => esc(p.name)).join(", ")} read on disk: see Projects)` : ""}`}. A report only: nothing here renames, removes or deprecates anything. Flags come from the script; keep / merge / deprecate is a judgement kept in <code>scripts/usage-audit/proposals.json</code>.</p>
<nav aria-label="Sections"><ul>
<li><a href="#flagged">Flagged</a></li><li><a href="#components">Components</a></li><li><a href="#parts">Parts</a></li><li><a href="#patterns">Patterns</a></li><li><a href="#utilities">Utilities</a></li><li><a href="#shadcn">shadcn</a></li><li><a href="#projects">Projects</a></li><li><a href="#method">Method</a></li>
</ul></nav>

<div class="stats">
${stat(`${usedCount} / ${components.length}`, "components used anywhere")}
${stat(`${appUsed}`, "components used in an app")}
${stat(`${patternsUsed} / ${patterns.length}`, "patterns copied into a project")}
${stat(`${withWmds} / ${scanned}`, "projects that import WMDS")}
${stat(String(flags.length), "flagged items")}
${stat(String(counts("deprecated-used")), "deprecated, still used")}
${stat(String(counts("near-duplicate")), "near-duplicate candidates")}
${stat(String(byProposal("not reviewed")), "flags not reviewed")}
</div>

<h2 id="flagged">Flagged</h2>
<p>${plural(flags.filter((f) => f.type === "unused" && f.kind === "component").length, "unused component")} and ${plural(flags.filter((f) => f.type === "unused" && f.kind === "pattern").length, "uncopied pattern")}, ${counts("unused-in-apps")} used only in wmds-patterns, ${counts("used-once")} used once, ${plural(counts("near-duplicate"), "near-duplicate candidate")}, ${counts("deprecated-used")} deprecated but used. Proposals: ${byProposal("keep")} keep, ${byProposal("merge")} merge, ${byProposal("deprecate")} deprecate, ${byProposal("not reviewed")} not reviewed.</p>
${table({ id: "flags", caption: "Flagged items with the proposal for each", columns: [{ label: "Item" }, { label: "Flag" }, { label: "Kind" }, { label: "Why it's flagged", sort: false }, { label: "Proposal" }, { label: "Reason", sort: false }], rows: flagRows })}

<h2 id="components">Components</h2>
<p>Every component the package exports (from <code>src/package.manifest.ts</code> and <code>src/index.ts</code>). A file counts once per component however many of its exports it imports. Per project: files, then JSX elements and the latest commit date of a file using it.</p>
${table({ id: "components-table", caption: "Component use by project", columns: [{ label: "Component" }, { label: "Tier" }, { label: "Category" }, { label: "Projects", numeric: true }, { label: "Files", numeric: true }, { label: "Imports", numeric: true }, { label: "JSX", numeric: true }, { label: "Last touched" }, ...projectColumns], rows: componentRows, rowIds: components.map((u) => `component-${u.name}`) })}

<h2 id="parts">Compound parts</h2>
<p>Parts reached as <code>Card.Header</code>, counted where they are rendered as JSX.</p>
${table({ id: "parts-table", caption: "Compound part use", columns: [{ label: "Part" }, { label: "Component" }, { label: "Files", numeric: true }, { label: "JSX", numeric: true }, { label: "Projects" }], rows: partRows })}

<h2 id="patterns">Patterns</h2>
<p>wmds-patterns patterns and the projects that copied one (Copy code header, a function named like the pattern, or JSX of it). The patterns repo itself and preview projects (<code>"preview": true</code> in the config) don't count as a copy; a preview is listed as "preview only".</p>
${table({ id: "patterns-table", caption: "Pattern use", columns: [{ label: "Pattern" }, { label: "Status" }, { label: "WMDS components it uses" }, { label: "Projects", numeric: true }, { label: "Files", numeric: true }, { label: "Where" }, { label: "Last touched" }], rows: patternRows })}

<h2 id="utilities">Utilities</h2>
<details><summary>${plural(utilities.length, "utility export")} from <code>src/lib</code> (${utilities.filter((u) => u.totals.files).length} used)</summary>
${table({ id: "utilities-table", caption: "Utility use", columns: [{ label: "Utility" }, { label: "Files", numeric: true }, { label: "Projects" }], rows: utilityRows })}
</details>

<h2 id="shadcn">shadcn/ui structure</h2>
${shadcn ? `<p>${shadcn.rows.length} components listed at <code>${esc(shadcn.url)}</code>, ${shadcn.source === "live" ? `fetched live on ${esc(shadcn.fetchedAt)}` : `from the checked-in snapshot of ${esc(shadcn.fetchedAt)}`}${shadcn.snapshotDate ? ` (snapshot date ${esc(shadcn.snapshotDate)})` : ""}. Parts and variants come from each component's registry source (cva <code>variants</code>). Match: <strong>yes</strong> = same name; <strong>different name</strong> = WMDS does the job under another name; <strong>partial</strong> = WMDS covers part of the job; <strong>missing</strong> = nothing in WMDS. Names other than exact matches come from <code>shadcn-aliases.json</code>, a judgement. Suggestions only: nothing is renamed.</p>
<p>Part naming differs across the board: shadcn exports flat names (<code>CardHeader</code>); WMDS attaches parts to the root (<code>Card.Header</code>). The comparison strips the prefix before matching.</p>
${table({ id: "shadcn-table", caption: "shadcn/ui components and their WMDS counterparts", columns: [{ label: "shadcn" }, { label: "Match" }, { label: "WMDS" }, { label: "Storybook grouping", sort: false }, { label: "Parts", sort: false }, { label: "Variants", sort: false }, { label: "Note", sort: false }], rows: shadcnRows })}
<h3>WMDS components with no shadcn counterpart (${shadcn.wmdsOnly.length})</h3>
<ul class="plain">${shadcn.wmdsOnly.map((w) => `<li><code>${esc(w.name)}</code> <span class="note">(${esc(w.category ?? "")}) ${esc(w.summary)}</span></li>`).join("")}</ul>` : "<p>No shadcn data: the fetch failed and there is no snapshot.</p>"}

<h2 id="projects">Projects scanned</h2>
<p>Each git project is read at its origin default branch after a fetch, not as it happens to be checked out; the local checkout column says how far it is from what was read.${onDisk.length ? ` <strong>Read on disk instead: ${onDisk.map((p) => `${esc(p.name)} (${esc(p.scannedFrom.reason)})`).join(", ")}.</strong>` : ""}</p>
${table({ id: "projects-table", caption: "Projects, the ref and commit read", filter: false, columns: [{ label: "Project" }, { label: "Kind" }, { label: "Read from" }, { label: "Local checkout" }, { label: "WMDS dependency" }, { label: "Files scanned", numeric: true }, { label: "Files using WMDS", numeric: true }, { label: "Re-export hubs" }], rows: projectRows })}
<h3>Version check</h3>
${(data.versionChecks ?? []).length ? `<p>Components counted as used in a project whose WMDS doesn't have them yet. A human should look: the import may be a false match, or the version label stale.</p><ul class="plain">${data.versionChecks.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : "<p>Every component counted as used exists in the WMDS that project resolves to (for a git pin, in the pinned commit).</p>"}
${data.notes.length ? `<ul class="plain">${data.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}

<h2 id="method">Method and limits</h2>
<ul class="plain">${data.heuristics.notes.map((n) => `<li>${esc(n)}</li>`).join("")}
<li>Near-duplicate rules: ${Object.entries(data.heuristics.nearDuplicate).map(([k, v]) => `<code>${esc(k)}</code> ${esc(Array.isArray(v) ? v.join(", ") : v)}`).join("; ")}.</li>
<li>Not seen: <code>require()</code>, imports built at run time, MDX, components handed through props or context by a file that doesn't import them, copies renamed after pasting, and any project not on this Mac.</li></ul>
</main>
<script>
(function () {
  function value(cell, type) {
    var v = cell.getAttribute("data-sort") || "";
    return type === "num" ? parseFloat(v) || 0 : v.toLowerCase();
  }
  document.querySelectorAll("button.sort").forEach(function (button) {
    button.addEventListener("click", function () {
      var th = button.closest("th");
      var table = button.closest("table");
      var col = Number(button.getAttribute("data-col"));
      var type = button.getAttribute("data-type");
      var dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      table.querySelectorAll("thead th").forEach(function (h) { h.removeAttribute("aria-sort"); });
      th.setAttribute("aria-sort", dir);
      var body = table.tBodies[0];
      var rows = Array.prototype.slice.call(body.rows);
      rows.sort(function (a, b) {
        var x = value(a.cells[col], type), y = value(b.cells[col], type);
        var r = x < y ? -1 : x > y ? 1 : 0;
        return dir === "ascending" ? r : -r;
      });
      rows.forEach(function (row) { body.appendChild(row); });
    });
  });
  document.querySelectorAll("input[data-table]").forEach(function (input) {
    var table = document.getElementById(input.getAttribute("data-table"));
    var counter = document.querySelector('[data-count-for="' + table.id + '"]');
    function apply() {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
        var hit = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
        row.hidden = !hit;
        if (hit) shown++;
      });
      counter.textContent = q ? shown + " of " + table.tBodies[0].rows.length + " rows" : "";
    }
    input.addEventListener("input", apply);
  });
})();
</script>
</body>
</html>
`;
}

function parseArgs(argv) {
  const args = { in: null, out: null, proposals: path.join(here, "proposals.json") };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--in") args.in = argv[++i];
    else if (argv[i] === "--out") args.out = argv[++i];
    else if (argv[i] === "--proposals") args.proposals = argv[++i];
    else throw new Error(`Unknown flag: ${argv[i]}`);
  }
  if (!args.in || !args.out) throw new Error("--in <file.json> and --out <file.html> are required");
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const data = JSON.parse(readFileSync(args.in, "utf8"));
  const proposals = JSON.parse(readFileSync(args.proposals, "utf8")).proposals ?? {};
  const tokensCss = themeTokens(readFileSync(path.join(here, "../../src/theme/colors.css"), "utf8"));
  writeFileSync(args.out, renderHtml(data, { proposals, tokensCss }));
  process.stderr.write(`wrote ${path.resolve(args.out)}\n`);
}
