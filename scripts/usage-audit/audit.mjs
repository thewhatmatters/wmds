#!/usr/bin/env node
/**
 * WMDS usage audit — scans local projects for WMDS components and wmds-patterns patterns and writes
 * one JSON file (schema: README.md in this folder). Read-only outside its output file: it parses
 * source and runs `git log` / `git rev-parse` in each project; it never checks anything out.
 *
 *   node scripts/usage-audit/audit.mjs --out <file.json> [--config <file>] [--project <path>]…
 *     [--no-discover] [--offline] [--update-shadcn-snapshot]
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compareShadcn, computeFlags, nearDuplicateRules, rollUp, unresolvedWmdsRefs } from "./lib/analyze.mjs";
import { gitInfo, lastTouched } from "./lib/git.mjs";
import { readInventory } from "./lib/inventory.mjs";
import { readPatterns } from "./lib/patterns.mjs";
import { scanProject } from "./lib/scan.mjs";
import { fetchShadcn } from "./lib/shadcn.mjs";
import { centralDay } from "./lib/time.mjs";

export const schemaVersion = 1;

const here = path.dirname(fileURLToPath(import.meta.url));
const wmdsRoot = path.resolve(here, "../..");
const home = (p) => (p.startsWith("~") ? path.join(os.homedir(), p.slice(1)) : path.resolve(p));
/** Paths in the JSON are written with ~ so the file doesn't carry the machine's home folder. */
const tilde = (p) => (p.startsWith(os.homedir()) ? `~${p.slice(os.homedir().length)}` : p);

function parseArgs(argv) {
  const args = { config: path.join(here, "config.json"), projects: [], discover: true, offline: false, updateSnapshot: false, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--config") args.config = argv[++i];
    else if (a === "--project") args.projects.push(argv[++i]);
    else if (a === "--no-discover") args.discover = false;
    else if (a === "--offline") args.offline = true;
    else if (a === "--update-shadcn-snapshot") args.updateSnapshot = true;
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--help" || a === "-h") {
      console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(2, 9).join("\n"));
      process.exit(0);
    } else throw new Error(`Unknown flag: ${a}`);
  }
  if (!args.out) throw new Error("--out <file.json> is required");
  return args;
}

function depsMention(pkgFile, packageNames) {
  try {
    const pkg = JSON.parse(readFileSync(pkgFile, "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
    return packageNames.find((n) => n in deps) ?? null;
  } catch {
    return null;
  }
}

/** package.json files under the roots that depend on WMDS (by any of its names). */
function discover(config, known) {
  const found = [];
  const skip = new Set(config.discover?.skipDirs ?? []);
  const walk = (dir, depth) => {
    if (depth > (config.discover?.maxDepth ?? 4)) return;
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    if (entries.some((e) => e.isFile() && e.name === "package.json")) {
      const name = depsMention(path.join(dir, "package.json"), config.packageNames);
      if (name) found.push({ dir, packageName: name });
    }
    for (const e of entries) if (e.isDirectory() && !skip.has(e.name) && !e.name.startsWith(".")) walk(path.join(dir, e.name), depth + 1);
  };
  for (const root of config.discover?.roots ?? []) walk(home(root), 0);
  const out = [];
  for (const { dir } of found) {
    const info = gitInfo(dir);
    const root = info.isRepo ? info.toplevel : dir;
    const key = info.isRepo ? info.commonDir : root;
    if (known.has(key) || known.has(root)) continue;
    known.add(key);
    known.add(root);
    out.push(root);
  }
  return out.sort();
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = JSON.parse(readFileSync(args.config, "utf8"));
  const generatedAt = new Date().toISOString();
  const inventory = readInventory(wmdsRoot);
  const patternsRepo = config.patternsRepo ? home(config.patternsRepo) : null;
  const patterns = patternsRepo ? readPatterns(patternsRepo) : [];
  const wmdsGit = gitInfo(wmdsRoot);

  const listed = args.projects.length
    ? args.projects.map((p) => ({ name: path.basename(home(p)), path: p }))
    : config.projects;
  const known = new Set();
  if (wmdsGit.isRepo) known.add(wmdsGit.commonDir);
  const projects = [];
  const notes = [];
  for (const p of listed) {
    const root = home(p.path);
    const info = existsSync(root) ? gitInfo(root) : { isRepo: false };
    if (info.isRepo) known.add(info.commonDir);
    known.add(root);
    projects.push({ name: p.name, root, kind: p.kind ?? (patternsRepo && root === patternsRepo ? "patterns" : "app"), source: "config", info, exists: existsSync(root) });
  }
  if (args.discover && !args.projects.length) {
    for (const root of discover(config, known)) {
      let name = path.basename(root);
      while (projects.some((p) => p.name === name)) name = `${name}-2`;
      projects.push({ name, root, kind: "app", source: "discovered", info: gitInfo(root), exists: true });
    }
  }

  const deprecatedProps = inventory.components.flatMap((c) => c.deprecatedProps);
  const isKnown = (name) => name in inventory.exportIndex;
  const patternNames = patterns.map((p) => ({ id: p.id, name: p.name }));
  for (const project of projects) {
    if (!project.exists) {
      notes.push(`${project.name}: ${tilde(project.root)} does not exist on this Mac; not scanned.`);
      continue;
    }
    process.stderr.write(`scan ${project.name}…\n`);
    project.scan = scanProject(project.root, {
      packageNames: config.packageNames,
      exclude: config.exclude?.[project.name] ?? [],
      isKnown,
      deprecatedProps,
      patternNames,
    });
    const files = [...new Set([...project.scan.usage.map((u) => u.file), ...project.scan.patternFiles.map((f) => f.file)])];
    const touched = project.info.isRepo ? lastTouched(project.root, files) : {};
    project.lastTouched = Object.fromEntries(Object.entries(touched).map(([f, d]) => [f, d ? new Date(d).toISOString() : null]));
    if (!project.scan.usage.length) notes.push(`${project.name}: no file imports WMDS.`);
    const g = project.info;
    if (g.isRepo && g.behindRemoteDefault) {
      notes.push(`${project.name}: the checkout scanned (${g.branch ?? "detached"} at ${g.commit.slice(0, 7)}) is ${g.behindRemoteDefault} commit${g.behindRemoteDefault === 1 ? "" : "s"} behind origin/${g.defaultBranch} (${g.remoteDefaultCommit.slice(0, 7)}) as of its last fetch; pull it to audit what's merged.`);
    }
  }

  const usage = rollUp({ inventory, patterns, projects });
  const flags = computeFlags({ inventory, usage, projects });

  // shadcn: live, else the snapshot.
  const snapshotFile = path.join(here, "shadcn-snapshot.json");
  const snapshot = existsSync(snapshotFile) ? JSON.parse(readFileSync(snapshotFile, "utf8")) : null;
  let shadcn = null;
  let shadcnSource = "snapshot";
  if (!args.offline) {
    process.stderr.write("fetch shadcn…\n");
    shadcn = await fetchShadcn(centralDay(generatedAt));
    if (shadcn) shadcnSource = "live";
  }
  if (!shadcn) shadcn = snapshot;
  if (shadcn && shadcnSource === "live" && args.updateSnapshot) writeFileSync(snapshotFile, `${JSON.stringify(shadcn, null, 2)}\n`);
  const aliases = JSON.parse(readFileSync(path.join(here, "shadcn-aliases.json"), "utf8")).aliases;
  const shadcnCompare = shadcn ? compareShadcn({ inventory, shadcn, aliases }) : null;
  const unresolved = unresolvedWmdsRefs(shadcnCompare);
  if (unresolved.length) {
    throw new Error(`The shadcn section cites WMDS names that are neither a component nor a part of one: ${unresolved.join(", ")}. Fix shadcn-aliases.json.`);
  }

  const patternUses = new Map(); // pattern id → WMDS components its file uses
  const patternsProject = projects.find((p) => p.kind === "patterns" && p.scan);
  for (const p of patterns) {
    const use = patternsProject?.scan.usage.find((u) => u.file === p.file);
    const comps = new Set();
    for (const name of Object.keys(use?.names ?? {})) {
      const owner = inventory.exportIndex[name];
      if (owner?.component) comps.add(owner.component);
    }
    patternUses.set(p.id, [...comps].sort());
  }

  const output = {
    schemaVersion,
    generatedAt,
    wmds: {
      package: inventory.packageName,
      version: inventory.version,
      root: tilde(wmdsRoot),
      branch: wmdsGit.branch ?? null,
      commit: wmdsGit.commit ?? null,
    },
    projects: projects.map((p) => ({
      name: p.name,
      path: tilde(p.root),
      kind: p.kind,
      source: p.source,
      scanned: Boolean(p.scan),
      git: p.info.isRepo
        ? { branch: p.info.branch, detached: p.info.detached, defaultBranch: p.info.defaultBranch, onDefaultBranch: p.info.branch !== null && p.info.branch === p.info.defaultBranch, commit: p.info.commit, commitDate: p.info.commitDate ? new Date(p.info.commitDate).toISOString() : null, modifiedFiles: p.info.modifiedFiles, remoteDefaultCommit: p.info.remoteDefaultCommit, behindRemoteDefault: p.info.behindRemoteDefault, aheadOfRemoteDefault: p.info.aheadOfRemoteDefault }
        : null,
      wmdsDependency: p.exists ? dependencyOf(p.root, config.packageNames) : null,
      wmdsInstalled: p.exists ? installedVersion(p.root, config.packageNames) : null,
      filesScanned: p.scan?.filesScanned ?? 0,
      filesUsingWmds: p.scan?.usage.filter((u) => Object.keys(u.names).length).length ?? 0,
      reexportHubs: p.scan?.usage.filter((u) => u.hub).map((u) => ({ file: u.file, names: u.hub })) ?? [],
      subpathImports: p.scan?.subpathImports ?? [],
      unknownNames: p.scan?.unknownNames ?? {},
    })),
    inventory: {
      components: inventory.components.map((c) => ({
        name: c.name, tier: c.tier, category: c.category, summary: c.summary, storybookTitle: c.storybookTitle,
        addedIn: c.addedIn, composedBy: c.composedBy,
        exports: c.exports, parts: c.parts, composes: c.composes, deprecatedProps: c.deprecatedProps,
        props: c.props.map((p) => ({ name: p.name, values: p.values, deprecated: p.deprecated })),
      })),
      utilities: inventory.utilities,
      planned: inventory.planned,
    },
    patterns: patterns.map((p) => ({ ...p, components: patternUses.get(p.id) ?? [] })),
    usage,
    flags,
    heuristics: {
      nearDuplicate: nearDuplicateRules,
      notes: [
        "Usage = static imports of the package (any name in packageNames), renamed and namespace imports, `const { X } = await import(pkg)`, and imports through re-export hub files resolved by relative path or tsconfig paths.",
        "A component counts once per file however many of its exports the file imports; jsx counts elements, refs counts other references to the binding.",
        "Pattern use = a file outside wmds-patterns that carries the Copy code header (`WMDS pattern: <type>/<variant>`), defines a function or const named like the pattern, or renders it as JSX.",
        "Near-duplicate: two of these signals, or props alone ≥ propJaccardAlone — props (Jaccard of own prop names, generic props removed), name (a shared CamelCase word of 4+ letters), job (same catalog category and summary-word Jaccard). Pairs where one composes the other are skipped.",
      ],
    },
    shadcn: shadcn
      ? { source: shadcnSource, fetchedAt: shadcn.fetchedAt, url: shadcn.source, snapshotDate: snapshot?.fetchedAt ?? null, ...shadcnCompare }
      : null,
    notes: notes.sort(),
  };

  const out = path.resolve(args.out);
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(output, null, 2)}\n`);
  process.stderr.write(`wrote ${out}\n`);
}

/** The WMDS version the project's lockfile (or node_modules) resolves to; read-only. */
function installedVersion(root, packageNames) {
  for (const name of packageNames) {
    try {
      const lock = JSON.parse(readFileSync(path.join(root, "package-lock.json"), "utf8"));
      const entry = lock.packages?.[`node_modules/${name}`];
      if (entry?.version) return { version: entry.version, from: "package-lock.json" };
    } catch {
      // no lockfile
    }
    try {
      const pkg = JSON.parse(readFileSync(path.join(root, "node_modules", name, "package.json"), "utf8"));
      return { version: pkg.version, from: "node_modules" };
    } catch {
      // not installed
    }
  }
  return null;
}

function dependencyOf(root, packageNames) {
  const file = path.join(root, "package.json");
  if (!existsSync(file)) return null;
  try {
    const pkg = JSON.parse(readFileSync(file, "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
    const name = packageNames.find((n) => n in deps);
    return name ? { name, range: deps[name] } : null;
  } catch {
    return null;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
