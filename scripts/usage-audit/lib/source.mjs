/**
 * What the audit reads for a project: its remote default branch, so the result doesn't depend on
 * whatever is checked out. `git fetch` updates remote-tracking refs only; the commit's files are
 * extracted with `git archive` into a temp folder the caller deletes. The working tree, the index
 * and local branches are never touched (no pull, checkout, reset or `remote set-head`).
 *
 * Falls back to the folder as it is on disk, with the reason, when the folder isn't a git repo, has
 * no `origin`, the fetch fails (offline), or no default branch resolves.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

function git(cwd, args, { timeout = 120000 } = {}) {
  try {
    return execFileSync("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    }).trim();
  } catch {
    return null;
  }
}

/** origin/HEAD, else origin/main, else origin/master: `{ ref, commit }` or null. Reads local refs only. */
export function resolveRemoteDefault(repo) {
  const head = git(repo, ["symbolic-ref", "--quiet", "refs/remotes/origin/HEAD"]);
  const candidates = [head, "refs/remotes/origin/main", "refs/remotes/origin/master"].filter(Boolean);
  for (const full of candidates) {
    const commit = git(repo, ["rev-parse", "--verify", "--quiet", `${full}^{commit}`]);
    if (commit) return { ref: full.replace(/^refs\/remotes\//, ""), commit, via: full === head ? "origin/HEAD" : "fallback" };
  }
  return null;
}

/**
 * Decides what to scan for `root`. Returns
 * `{ mode: "remote" | "on-disk", dir, ref, commit, commitDate, reason, local: { branch, commit, behind, ahead } | null, cleanup }`.
 * `dir` is the folder to scan (the temp copy, or `root` itself); call `cleanup()` when done.
 */
export function prepareSource(root, { onDisk = false, fetch = true } = {}) {
  const none = () => {};
  const diskSource = (reason) => ({ mode: "on-disk", dir: root, ref: null, commit: null, commitDate: null, reason, local: null, cleanup: none });
  if (onDisk) return diskSource("--on-disk");
  const top = git(root, ["rev-parse", "--show-toplevel"]);
  if (!top) return diskSource("not a git repository");
  if (!git(top, ["remote", "get-url", "origin"])) return diskSource("no remote named origin");
  if (fetch) {
    const fetched = spawnSync("git", ["-C", top, "fetch", "--quiet", "--no-tags", "origin"], {
      stdio: "ignore",
      timeout: 120000,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    });
    if (fetched.status !== 0) return diskSource("git fetch failed (offline or no access)");
  }
  const target = resolveRemoteDefault(top);
  if (!target) return diskSource("no origin/HEAD, origin/main or origin/master");

  // git reports the real path (/private/var on macOS for /var): compare real paths.
  const prefix = path.relative(realpathSync(top), realpathSync(root)).split(path.sep).join("/");
  const temp = mkdtempSync(path.join(tmpdir(), "wmds-usage-audit-"));
  const cleanup = () => rmSync(temp, { recursive: true, force: true });
  const archive = spawnSync("git", ["-C", top, "archive", "--format=tar", target.commit, ...(prefix ? [prefix] : [])], {
    maxBuffer: 1024 * 1024 * 1024,
    timeout: 300000,
  });
  if (archive.status !== 0) {
    cleanup();
    return diskSource(`git archive failed for ${target.ref}`);
  }
  mkdirSync(temp, { recursive: true });
  const untar = spawnSync("tar", ["-x", "-C", temp], { input: archive.stdout, timeout: 300000 });
  if (untar.status !== 0) {
    cleanup();
    return diskSource("could not unpack the archive");
  }
  const localCommit = git(top, ["rev-parse", "HEAD"]);
  const branch = git(top, ["rev-parse", "--abbrev-ref", "HEAD"]);
  const count = (range) => Number(git(top, ["rev-list", "--count", range]) ?? 0);
  return {
    mode: "remote",
    dir: prefix ? path.join(temp, prefix) : temp,
    repo: top,
    prefix,
    ref: target.ref,
    refVia: target.via,
    commit: target.commit,
    commitDate: git(top, ["log", "-1", "--format=%cI", target.commit]),
    reason: null,
    local: localCommit
      ? { branch: branch === "HEAD" ? null : branch, commit: localCommit, behind: count(`HEAD..${target.commit}`), ahead: count(`${target.commit}..HEAD`) }
      : null,
    cleanup,
  };
}

/** Latest commit date (ISO) of each file at `rev` (or HEAD), or null for a file git never committed. */
export function lastTouchedAt(repo, files, { rev = "HEAD", prefix = "" } = {}) {
  const out = {};
  for (const file of files) {
    const full = prefix ? `${prefix}/${file}` : file;
    out[file] = git(repo, ["log", "-1", "--format=%cI", rev, "--", full]) || null;
  }
  return out;
}
