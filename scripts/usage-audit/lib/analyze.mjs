/**
 * Turns scan results into per-item usage and flags, and compares WMDS with shadcn/ui.
 * Everything here is a pure function of its inputs, sorted, so two runs on the same disk agree.
 */
import { genericProps } from "./inventory.mjs";

const byName = (a, b) => a.localeCompare(b);

/**
 * Near-duplicate scoring. Each signal adds points; a pair at or above `threshold` is a candidate.
 * - props: Jaccard of the two components' own prop names ≥ propJaccard with
 *   ≥ propShared shared, or ≥ propSharedAlone shared at any Jaccard → 2 points, 3 at ≥ propJaccardStrong;
 *   (Generic props are removed, and so is any prop on more than `commonPropShare` of all components —
 *   label, description, status, message, size… — a shared convention, not a sign of a shared job.)
 * - name: a shared CamelCase word of 4+ letters that isn't a generic word (`genericNameWords`) → 1;
 * - category: the same catalog category → 1;
 * - job: summary-word Jaccard ≥ summaryJaccard → 1.
 * Skipped: a family layer, where one name contains the other and composes it (CheckboxGroup → Checkbox).
 * Other composition is reported on the candidate, not used to drop it (Sheet builds on Dialog's internals).
 */
export const nearDuplicateRules = {
  threshold: 2,
  commonPropShare: 0.1,
  propJaccard: 0.4,
  propJaccardStrong: 0.6,
  propShared: 4,
  propSharedAlone: 6,
  summaryJaccard: 0.15,
  minNameToken: 4,
  genericNameWords: ["button", "control", "field", "group", "input", "link", "list", "text", "tile"],
};

const stop = new Set("a an and the of or to in on for with from by as at is it its one each any that this into under over beside not without who what when where than then their them they your you".split(" "));

function words(text) {
  return new Set(
    text.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 2 && !stop.has(w)).map((w) => w.replace(/s$/, "")),
  );
}

function jaccard(a, b) {
  if (!a.size || !b.size) return { score: 0, shared: [] };
  const shared = [...a].filter((x) => b.has(x)).sort();
  return { score: shared.length / new Set([...a, ...b]).size, shared };
}

/** `StepProgress` → ["step", "progress"]; a plural `Steps` → "step". */
export function nameTokens(name) {
  return (name.match(/[A-Z][a-z0-9]*|[a-z0-9]+/g) ?? []).map((t) => t.toLowerCase().replace(/([^s])s$/, "$1"));
}

const ownProps = (c, common) => new Set(c.props.map((p) => p.name).filter((n) => !genericProps.has(n) && !common.has(n) && !/^(aria|data)/.test(n)));

/** Props on more than `share` of all components: conventions every control follows. */
export function commonProps(components, share) {
  const counts = new Map();
  for (const c of components) for (const p of c.props) counts.set(p.name, (counts.get(p.name) ?? 0) + 1);
  return new Set([...counts.entries()].filter(([, n]) => n > components.length * share).map(([name]) => name).sort());
}

export function nearDuplicates(components, rules = nearDuplicateRules) {
  const out = [];
  const generic = new Set(rules.genericNameWords);
  const common = commonProps(components, rules.commonPropShare);
  for (let i = 0; i < components.length; i++) {
    for (let j = i + 1; j < components.length; j++) {
      const a = components[i];
      const b = components[j];
      const aOnB = a.composes.includes(b.name);
      const bOnA = b.composes.includes(a.name);
      if ((aOnB && a.name.includes(b.name)) || (bOnA && b.name.includes(a.name))) continue;
      const signals = [];
      let score = 0;
      const props = jaccard(ownProps(a, common), ownProps(b, common));
      if ((props.score >= rules.propJaccard && props.shared.length >= rules.propShared) || props.shared.length >= rules.propSharedAlone) {
        const points = props.score >= rules.propJaccardStrong ? 3 : 2;
        score += points;
        signals.push({ signal: "props", points, score: round(props.score), shared: props.shared });
      }
      const tokensA = new Set(nameTokens(a.name).filter((t) => t.length >= rules.minNameToken && !generic.has(t)));
      const sharedTokens = [...new Set(nameTokens(b.name).filter((t) => tokensA.has(t)))].sort();
      if (sharedTokens.length) {
        score += 1;
        signals.push({ signal: "name", points: 1, shared: sharedTokens });
      }
      if (a.category && a.category === b.category) {
        score += 1;
        signals.push({ signal: "category", points: 1, category: a.category });
        // Summary words only compare within a category: across categories they match on filler.
        const summary = jaccard(words(a.summary), words(b.summary));
        if (summary.score >= rules.summaryJaccard) {
          score += 1;
          signals.push({ signal: "job", points: 1, score: round(summary.score), shared: summary.shared });
        }
      }
      if (score >= rules.threshold) {
        const composes = aOnB ? `${a.name} composes ${b.name}` : bOnA ? `${b.name} composes ${a.name}` : null;
        out.push({ id: `near-duplicate:${a.name}+${b.name}`, items: [a.name, b.name], score, signals, composes });
      }
    }
  }
  return out.sort((x, y) => x.id.localeCompare(y.id));
}

const round = (n) => Math.round(n * 100) / 100;

/** Rolls per-file scan results into per-component, per-part, per-utility and per-pattern usage. */
export function rollUp({ inventory, patterns, projects }) {
  const ownerOf = (name) => inventory.exportIndex[name] ?? null;
  const items = new Map(); // key: component:<Name> | utility:<name> | part:<Card.Header> | pattern:<id>
  const ensure = (key, base) => {
    if (!items.has(key)) items.set(key, { ...base, projects: {} });
    return items.get(key);
  };
  for (const c of inventory.components) {
    ensure(`component:${c.name}`, { kind: "component", name: c.name });
    for (const part of c.parts) ensure(`part:${part}`, { kind: "part", name: part, component: c.name });
    for (const e of c.exports.filter((x) => x.kind !== "type")) ensure(`export:${e.name}`, { kind: "export", name: e.name, component: c.name });
  }
  for (const u of inventory.utilities.filter((x) => x.kind !== "type")) ensure(`utility:${u.name}`, { kind: "utility", name: u.name });
  for (const p of patterns) ensure(`pattern:${p.id}`, { kind: "pattern", name: p.id });

  const touch = (item, project, file, counts, date) => {
    const entry = item.projects[project] ?? { files: 0, imports: 0, jsx: 0, refs: 0, lastTouched: null, fileList: [] };
    if (!entry.fileList.includes(file)) {
      entry.fileList.push(file);
      entry.files += 1;
    }
    entry.imports += counts.imports ?? 0;
    entry.jsx += counts.jsx ?? 0;
    entry.refs += counts.refs ?? 0;
    if (date && (!entry.lastTouched || date > entry.lastTouched)) entry.lastTouched = date;
    item.projects[project] = entry;
  };

  for (const project of projects) {
    if (!project.scan) continue;
    const dates = project.lastTouched ?? {};
    for (const use of project.scan.usage) {
      const date = dates[use.file] ?? null;
      for (const [name, counts] of Object.entries(use.names)) {
        const owner = ownerOf(name);
        if (!owner) continue;
        if (owner.component) {
          touch(items.get(`component:${owner.component}`), project.name, use.file, counts, date);
          if (owner.kind !== "type") touch(items.get(`export:${name}`), project.name, use.file, counts, date);
        } else if (owner.kind !== "type" && items.has(`utility:${name}`)) {
          touch(items.get(`utility:${name}`), project.name, use.file, counts, date);
        }
      }
      for (const [part, jsx] of Object.entries(use.parts)) {
        const key = `part:${part}`;
        if (items.has(key)) touch(items.get(key), project.name, use.file, { jsx }, date);
      }
    }
    if (project.kind === "patterns") continue; // a pattern's own repo is its source, not a use
    for (const pf of project.scan.patternFiles) {
      const date = dates[pf.file] ?? null;
      for (const hit of pf.patterns) {
        const item = items.get(`pattern:${hit.id}`);
        // A preview or gallery project renders patterns to look at them: listed, not a copy.
        if (project.preview) {
          item.previews ??= {};
          item.previews[project.name] = [...new Set([...(item.previews[project.name] ?? []), pf.file])].sort(byName);
        } else {
          touch(item, project.name, pf.file, { imports: hit.copy ? 1 : 0, jsx: hit.jsx }, date);
        }
      }
    }
  }

  const finish = (item) => {
    const names = Object.keys(item.projects).sort(byName);
    const projectsOut = {};
    let files = 0, imports = 0, jsx = 0, refs = 0;
    for (const n of names) {
      const { fileList, ...rest } = item.projects[n];
      projectsOut[n] = { ...rest, fileList: fileList.sort(byName) };
      files += rest.files;
      imports += rest.imports;
      jsx += rest.jsx;
      refs += rest.refs;
    }
    const previews = item.previews ? Object.fromEntries(Object.entries(item.previews).sort(([a], [b]) => a.localeCompare(b))) : undefined;
    return { ...item, projects: projectsOut, ...(previews ? { previews } : {}), totals: { projects: names.length, files, imports, jsx, refs } };
  };
  return [...items.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => finish(v));
}

/** Flags; every flag has a stable id the proposals file keys on. */
export function computeFlags({ inventory, usage, projects }) {
  const appProjects = new Set(projects.filter((p) => p.kind === "app").map((p) => p.name));
  const get = (kind, name) => usage.find((u) => u.kind === kind && u.name === name);
  const flags = [];
  for (const item of usage.filter((u) => u.kind === "component" || u.kind === "pattern")) {
    const appFiles = Object.entries(item.projects).filter(([p]) => appProjects.has(p)).reduce((n, [, v]) => n + v.files, 0);
    if (item.totals.files === 0) {
      const c = item.kind === "component" ? inventory.components.find((x) => x.name === item.name) : null;
      const extra = [
        c?.composedBy?.length ? `Built into ${c.composedBy.join(", ")}.` : "",
        c?.addedIn ? `Added in ${c.addedIn}.` : "",
      ].filter(Boolean).join(" ");
      const seen = item.previews ? ` Shown only in previews: ${Object.entries(item.previews).map(([p, f]) => `${p} ${f.join(", ")}`).join("; ")}.` : "";
      const none = item.kind === "pattern" ? "No project has copied it." : "No file in any scanned project imports it.";
      flags.push({ id: `unused:${item.kind}:${item.name}`, type: "unused", kind: item.kind, items: [item.name], detail: `${none}${seen}${extra ? ` ${extra}` : ""}` });
    } else if (item.kind === "component" && appFiles === 0) {
      flags.push({ id: `unused-in-apps:component:${item.name}`, type: "unused-in-apps", kind: item.kind, items: [item.name], detail: `Used only in wmds-patterns (${item.totals.files} file${item.totals.files === 1 ? "" : "s"}), in no app.` });
    } else if (item.totals.files === 1) {
      const [project] = Object.keys(item.projects);
      flags.push({ id: `used-once:${item.kind}:${item.name}`, type: "used-once", kind: item.kind, items: [item.name], detail: `One file: ${project} ${item.projects[project].fileList[0]}.` });
    }
  }
  for (const nd of nearDuplicates(inventory.components)) {
    const describe = nd.signals.map((s) =>
      s.signal === "props" ? `props overlap ${s.score} (${s.shared.join(", ")})`
        : s.signal === "name" ? `name shares "${s.shared.join(", ")}"`
          : s.signal === "category" ? `same category (${s.category})`
            : `summaries share ${s.shared.join(", ")} (${s.score})`,
    );
    if (nd.composes) describe.push(nd.composes);
    flags.push({ id: nd.id, type: "near-duplicate", kind: "component", items: nd.items, score: nd.score, signals: nd.signals, detail: `Score ${nd.score}: ${describe.join("; ")}.` });
  }
  // Deprecated exports still imported, and deprecated props still passed.
  for (const c of inventory.components) {
    for (const e of c.exports.filter((x) => x.deprecated)) {
      const u = get("export", e.name);
      if (u && u.totals.files) flags.push({ id: `deprecated-used:${e.name}`, type: "deprecated-used", kind: "export", items: [e.name], detail: `${e.deprecatedNote || "Deprecated."} Used in ${Object.keys(u.projects).join(", ")}.` });
    }
  }
  for (const u of inventory.utilities.filter((x) => x.deprecated)) {
    const item = get("utility", u.name);
    if (item && item.totals.files) flags.push({ id: `deprecated-used:${u.name}`, type: "deprecated-used", kind: "utility", items: [u.name], detail: `${u.deprecatedNote || "Deprecated."} Used in ${Object.keys(item.projects).join(", ")}.` });
  }
  const propHits = new Map();
  for (const p of projects) {
    for (const use of p.scan?.usage ?? []) {
      for (const hit of use.deprecated) {
        const list = propHits.get(hit.id) ?? [];
        list.push(`${p.name} ${use.file}:${hit.line}`);
        propHits.set(hit.id, list);
      }
    }
  }
  for (const [id, where] of [...propHits.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const [on, prop] = id.split(" ");
    const note = inventory.components.flatMap((c) => c.deprecatedProps).find((d) => d.on === on && d.prop === prop)?.note ?? "";
    flags.push({ id: `deprecated-used:${on}.${prop}`, type: "deprecated-used", kind: "prop", items: [`${on} ${prop}`], detail: `${note || "Deprecated."} Passed at ${where.sort(byName).join(", ")}.` });
  }
  const order = ["deprecated-used", "near-duplicate", "unused", "unused-in-apps", "used-once"];
  return flags.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || a.id.localeCompare(b.id));
}

/**
 * What a WMDS name the report cites is: a component row of the inventory, a compound part of one
 * (`Dropdown.Menu`, also exported flat as `DropdownMenu`), or another export of a component's module
 * (`AlertDialog` from Dialog, `ChipFilterGroup` from Chip). `relation: "unresolved"` is a bug in the
 * report (a stale alias or a name WMDS no longer exports): `unresolvedWmdsRefs` lists them.
 */
export function resolveWmdsName(inventory, name) {
  if (inventory.components.some((c) => c.name === name)) return { name, component: name, relation: "component", part: null };
  for (const c of inventory.components) {
    if (c.parts.includes(name)) return { name, component: c.name, relation: "part", part: name };
    const flat = c.parts.find((p) => p.replace(/\./g, "") === name);
    if (flat) return { name, component: c.name, relation: "part", part: flat };
  }
  for (const c of inventory.components) {
    if (c.exports.some((e) => e.name === name && e.kind === "component")) return { name, component: c.name, relation: "export", part: null };
  }
  return { name, component: null, relation: "unresolved", part: null };
}

/** Every WMDS name the shadcn section cites that resolves to no inventory row or declared part. */
export function unresolvedWmdsRefs(compare) {
  if (!compare) return [];
  return compare.rows.flatMap((r) => r.wmdsRefs.filter((ref) => ref.relation === "unresolved").map((ref) => `${r.slug} → ${ref.name}`));
}

const pascal = (slug) => slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");

/** WMDS vs shadcn on name, Storybook grouping, variant naming and part naming. */
export function compareShadcn({ inventory, shadcn, aliases }) {
  const components = new Map(inventory.components.map((c) => [c.name, c]));
  const exportOwner = new Map();
  for (const c of inventory.components) for (const e of c.exports.filter((x) => x.kind === "component")) exportOwner.set(e.name, c.name);
  const matchedWmds = new Set();
  const rows = shadcn.components.map((s) => {
    const want = pascal(s.slug);
    const alias = aliases[s.slug];
    let match = "missing";
    let wmds = [];
    let note = "";
    if (components.has(want) || exportOwner.has(want)) {
      match = "yes";
      wmds = [want];
    } else {
      const ci = [...exportOwner.keys()].find((n) => n.toLowerCase() === want.toLowerCase());
      if (ci) {
        match = "different name";
        wmds = [ci];
        note = `Same word, different casing (${ci} vs ${want}).`;
      } else if (alias?.wmds?.length) {
        match = alias.partial ? "partial" : "different name";
        wmds = alias.wmds;
        note = alias.note ?? "";
      } else if (alias?.note) {
        note = alias.note;
      }
    }
    if (inventory.planned.includes(want) && match === "missing") note = `${note} Planned in the WMDS manifest.`.trim();
    for (const w of wmds) matchedWmds.add(exportOwner.get(w) ?? w);
    const primary = wmds[0];
    const owner = primary ? components.get(exportOwner.get(primary) ?? primary) : null;
    const grouping = owner
      ? {
          wmdsTitle: owner.storybookTitle,
          sameName: owner.name === want,
          note: owner.name === primary ? "" : `${primary} lives on the ${owner.name} page (${owner.storybookTitle}); shadcn gives it its own page.`,
        }
      : null;
    // Parts: shadcn exports `CardHeader`; WMDS has `Card.Header`.
    let parts = null;
    if (owner && s.parts.length) {
      // Strip the component's own name, case-insensitively (InputOTPSlot → Slot), only at a word boundary (Toaster stays).
      const strip = (name, prefix) =>
        name.toLowerCase().startsWith(prefix.toLowerCase()) && /^[A-Z]/.test(name.slice(prefix.length)) ? name.slice(prefix.length) : name;
      const theirs = s.parts.filter((p) => p.toLowerCase() !== want.toLowerCase()).map((p) => strip(p, want));
      // WMDS parts hang off the export (`Dropdown.Item` for DropdownMenu) or are flat exports (`DropdownItem`).
      // The folder's root counts only when the export is one of its parts (DropdownMenu is Dropdown.Menu; AlertDialog isn't Dialog's).
      const isPartOfOwner = primary === owner.name || owner.parts.includes(`${owner.name}.${primary.slice(owner.name.length)}`);
      const roots = isPartOfOwner ? [...new Set([primary, owner.name])] : [primary];
      const ours = owner.parts
        .map((p) => roots.find((r) => p.startsWith(`${r}.`)) && p.slice(p.indexOf(".") + 1))
        .filter((p) => p && !p.includes("."));
      const oursFlat = owner.exports
        .filter((e) => e.kind === "component" && !roots.includes(e.name))
        .flatMap((e) => roots.filter((r) => e.name.startsWith(r) && /^[A-Z]/.test(e.name.slice(r.length))).map((r) => e.name.slice(r.length)));
      const ourSet = new Set([...ours, ...oursFlat]);
      parts = {
        shadcn: s.parts,
        wmds: owner.parts.filter((p) => roots.some((r) => p.startsWith(`${r}.`))),
        same: theirs.filter((p) => ourSet.has(p)).sort(),
        shadcnOnly: theirs.filter((p) => !ourSet.has(p)).sort(),
        wmdsOnly: [...ourSet].filter((p) => !theirs.includes(p)).sort(),
      };
    }
    // Variants: shadcn cva keys vs WMDS props with string-literal values.
    let variants = null;
    if (owner && Object.keys(s.variants).length) {
      const literalProps = owner.props.filter((p) => p.values.length);
      variants = Object.entries(s.variants).map(([key, values]) => {
        const same = literalProps.find((p) => p.name === key);
        if (same) {
          return { shadcnKey: key, wmdsProp: key, sameName: true, shared: values.filter((v) => same.values.includes(v)), shadcnOnly: values.filter((v) => !same.values.includes(v)), wmdsOnly: same.values.filter((v) => !values.includes(v)) };
        }
        const best = literalProps
          .map((p) => ({ p, shared: values.filter((v) => p.values.includes(v)) }))
          .filter((x) => x.shared.length >= 2)
          .sort((x, y) => y.shared.length - x.shared.length || x.p.name.localeCompare(y.p.name))[0];
        if (best) {
          return { shadcnKey: key, wmdsProp: best.p.name, sameName: false, shared: best.shared, shadcnOnly: values.filter((v) => !best.p.values.includes(v)), wmdsOnly: best.p.values.filter((v) => !values.includes(v)) };
        }
        return { shadcnKey: key, wmdsProp: null, sameName: false, shared: [], shadcnOnly: values, wmdsOnly: [] };
      });
    }
    const wmdsRefs = wmds.map((w) => resolveWmdsName(inventory, w));
    return { slug: s.slug, label: s.label, shadcnName: want, match, wmds, wmdsRefs, note, grouping, parts, variants };
  });
  const wmdsOnly = inventory.components.filter((c) => !matchedWmds.has(c.name)).map((c) => ({ name: c.name, category: c.category, summary: c.summary }));
  return { rows, wmdsOnly };
}
