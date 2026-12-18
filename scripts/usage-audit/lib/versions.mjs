/**
 * Which WMDS a project really gets, and a check that what it uses existed there.
 *
 * A git pin (`github:thewhatmatters/wmds#<sha>`) carries the `version` of package.json at that commit,
 * which only moves at a release: a commit after 0.5.0 says 0.5.0 even when it holds 0.6.0's components.
 * So for a pin the label names the commit and the releases around it, and the check looks at the
 * commit's own tree in the WMDS repo.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

function git(cwd, args) {
  try {
    return execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/** `[0, 4, 52]`; null for anything that isn't x.y.z. */
export function parseVersion(v) {
  const m = String(v ?? "").replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? m.slice(1).map(Number) : null;
}

export function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  if (!x || !y) return 0;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

/** The commit of a git-pinned dependency (`…#<sha>` in the lockfile's `resolved` or package.json's range). */
export function pinnedCommit(...specs) {
  for (const spec of specs) {
    const m = String(spec ?? "").match(/#([0-9a-f]{7,40})$/);
    if (m) return m[1];
  }
  return null;
}

/** The release tags around a commit in the WMDS repo: the last one it contains and the first that contains it. */
export function releasesAround(wmdsRoot, commit) {
  if (git(wmdsRoot, ["cat-file", "-t", commit]) !== "commit") {
    return { known: false, after: null, firstContaining: null };
  }
  const after = git(wmdsRoot, ["describe", "--tags", "--abbrev=0", "--match", "v*", commit]);
  const containing = (git(wmdsRoot, ["tag", "--contains", commit, "--sort=v:refname", "--list", "v*"]) ?? "").split("\n").filter(Boolean);
  return { known: true, after: after?.replace(/^v/, "") ?? null, firstContaining: containing[0]?.replace(/^v/, "") ?? null };
}

/** What the project resolves WMDS to, read from its lockfile (or node_modules on disk). */
export function resolveInstalled(dir, packageNames, wmdsRoot) {
  let range = null;
  try {
    const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
    range = packageNames.map((n) => deps[n]).find(Boolean) ?? null;
  } catch {
    // no package.json
  }
  let found = null;
  for (const name of packageNames) {
    try {
      const lock = JSON.parse(readFileSync(path.join(dir, "package-lock.json"), "utf8"));
      const entry = lock.packages?.[`node_modules/${name}`];
      if (entry?.version) {
        found = { version: entry.version, from: "package-lock.json", resolved: entry.resolved ?? null };
        break;
      }
    } catch {
      // no lockfile
    }
    try {
      const pkg = JSON.parse(readFileSync(path.join(dir, "node_modules", name, "package.json"), "utf8"));
      found = { version: pkg.version, from: "node_modules", resolved: null };
      break;
    } catch {
      // not installed
    }
  }
  if (!found) return null;
  const commit = pinnedCommit(found.resolved, range);
  if (!commit) {
    const file = [found.resolved, range].find((x) => String(x ?? "").startsWith("file:"));
    const label = file ? `${found.version} (local file ${path.basename(file.slice(5))})` : found.version;
    return { version: found.version, from: found.from, commit: null, label };
  }
  const around = releasesAround(wmdsRoot, commit);
  const short = commit.slice(0, 8);
  let label = `git ${short} (package.json says ${found.version}; commit not in the local WMDS repo)`;
  if (around.known) {
    label = around.firstContaining
      ? `git ${short}: after ${around.after ?? "the first release"}, released in ${around.firstContaining}`
      : `git ${short}: after ${around.after ?? "the first release"}, not in a release yet`;
  }
  return { version: found.version, from: found.from, commit, afterRelease: around.after, firstRelease: around.firstContaining, label };
}

/**
 * The package a file belongs to: the nearest folder at or above it, inside the project, whose
 * package.json depends on WMDS (a repo can hold several apps, each with its own pin). Falls back to
 * the project root. Returns `(file) => { dir, installed }`, cached per folder.
 */
export function packageResolver(root, packageNames, wmdsRoot) {
  const cache = new Map();
  const declares = (dir) => {
    try {
      const pkg = JSON.parse(readFileSync(path.join(root, dir, "package.json"), "utf8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
      return packageNames.some((n) => n in deps);
    } catch {
      return false;
    }
  };
  const resolveDir = (dir) => {
    if (!cache.has(dir)) cache.set(dir, { dir, installed: resolveInstalled(path.join(root, dir), packageNames, wmdsRoot) });
    return cache.get(dir);
  };
  const forFile = (file) => {
    let dir = path.posix.dirname(file);
    while (dir !== "." && dir !== "/" && dir !== "") {
      if (declares(dir)) return resolveDir(dir);
      dir = path.posix.dirname(dir);
    }
    return resolveDir(".");
  };
  forFile.packages = () => [...cache.values()].filter((p) => p.dir !== ".").sort((a, b) => a.dir.localeCompare(b.dir));
  return forFile;
}

/**
 * Components counted as used where the WMDS that file's package resolves to doesn't have them yet:
 * a scan mistake or a stale label, for a human to look at. For a git pin, "doesn't have" means the
 * component's folder isn't in the pinned commit; otherwise that the component's first release
 * (`addedIn`) is newer than the resolved version. `p.packageFor(file)` gives `{ dir, installed }`.
 */
export function versionMismatches({ projects, inventory, usage, wmdsRoot }) {
  const notes = [];
  const byName = new Map(inventory.components.map((c) => [c.name, c]));
  const inCommit = new Map();
  const hasDir = (commit, dir) => {
    const key = `${commit}:${dir}`;
    if (!inCommit.has(key)) {
      const known = git(wmdsRoot, ["cat-file", "-t", commit]) === "commit";
      inCommit.set(key, !known || Boolean(git(wmdsRoot, ["ls-tree", "-d", "--name-only", commit, dir])));
    }
    return inCommit.get(key);
  };
  for (const p of projects) {
    if (!p.packageFor) continue;
    for (const u of usage) {
      if (u.kind !== "component" || !u.projects[p.name]) continue;
      const c = byName.get(u.name);
      const bad = new Map(); // label → files
      for (const file of u.projects[p.name].fileList) {
        const { dir, installed } = p.packageFor(file);
        if (!installed) continue;
        const componentDir = `src/components/${c.tier}s/${c.name}`;
        const missing = installed.commit
          ? !hasDir(installed.commit, componentDir)
          : Boolean(c.addedIn) && compareVersions(c.addedIn, installed.version) > 0;
        if (!missing) continue;
        const label = `${dir === "." ? "the project" : dir} resolves WMDS ${installed.label ?? installed.version}`;
        bad.set(label, [...(bad.get(label) ?? []), file]);
      }
      for (const [label, files] of bad) {
        notes.push(`${p.name}: ${c.name} is counted as used in ${files.join(", ")}, but ${label} and ${c.name} first shipped in ${c.addedIn ?? "a later commit"}. Check the import or the version.`);
      }
    }
  }
  return notes.sort();
}
