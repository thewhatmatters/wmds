/** Read-only git facts about a checkout. Every call is `git -C <root> …` with no writes. */
import { execFileSync } from "node:child_process";

function git(root, args) {
  try {
    return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

export function gitInfo(root) {
  const top = git(root, ["rev-parse", "--show-toplevel"]);
  if (!top) return { isRepo: false };
  const branch = git(root, ["rev-parse", "--abbrev-ref", "HEAD"]);
  const remoteHead = git(root, ["symbolic-ref", "--quiet", "refs/remotes/origin/HEAD"]);
  const defaultBranch = remoteHead ? remoteHead.replace("refs/remotes/origin/", "") : null;
  const status = git(root, ["status", "--porcelain", "--untracked-files=no"]) ?? "";
  return {
    isRepo: true,
    toplevel: top,
    commonDir: git(root, ["rev-parse", "--path-format=absolute", "--git-common-dir"]),
    branch: branch === "HEAD" ? null : branch,
    detached: branch === "HEAD",
    defaultBranch,
    commit: git(root, ["rev-parse", "HEAD"]),
    commitDate: git(root, ["log", "-1", "--format=%cI"]),
    modifiedFiles: status ? status.split("\n").length : 0,
    // Against the remote ref as last fetched: the audit never fetches.
    remoteDefaultCommit: defaultBranch ? git(root, ["rev-parse", `refs/remotes/origin/${defaultBranch}`]) : null,
    behindRemoteDefault: defaultBranch ? Number(git(root, ["rev-list", "--count", `HEAD..refs/remotes/origin/${defaultBranch}`]) ?? 0) : null,
    aheadOfRemoteDefault: defaultBranch ? Number(git(root, ["rev-list", "--count", `refs/remotes/origin/${defaultBranch}..HEAD`]) ?? 0) : null,
  };
}

/** Latest commit date (ISO, committer) of each file, or null for a file git has never committed. */
export function lastTouched(root, files) {
  const out = {};
  for (const file of files) out[file] = git(root, ["log", "-1", "--format=%cI", "--", file]) || null;
  return out;
}
