import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/** scripts/usage-audit is plain ESM (.mjs); the shapes the tests read are typed here. */
interface Counts {
  imports: number;
  jsx: number;
  refs: number;
}
interface FileUse {
  file: string;
  hub: string[] | "*" | null;
  via: string | null;
  names: Record<string, Counts>;
  parts: Record<string, number>;
  deprecated: { id: string; line: number }[];
}
interface ScanResult {
  filesScanned: number;
  usage: FileUse[];
  patternFiles: { file: string; patterns: { id: string; copy: boolean; jsx: number }[] }[];
}
interface ScanModule {
  scanProject: (
    root: string,
    options: {
      packageNames: string[];
      deprecatedProps?: { on: string; prop: string }[];
      patternNames?: { id: string; name: string }[];
    },
  ) => ScanResult;
}
interface TimeModule {
  formatCentral: (iso: string) => string;
  centralDay: (iso: string) => string;
}
interface WmdsRef {
  name: string;
  component: string | null;
  relation: "component" | "part" | "export" | "unresolved";
  part: string | null;
}
interface AnalyzeModule {
  resolveWmdsName: (inventory: unknown, name: string) => WmdsRef;
  compareShadcn: (input: { inventory: unknown; shadcn: unknown; aliases: Record<string, unknown> }) => { rows: { slug: string; wmdsRefs: WmdsRef[] }[] };
  unresolvedWmdsRefs: (compare: unknown) => string[];
}
interface Source {
  mode: "remote" | "on-disk";
  dir: string;
  ref: string | null;
  commit: string | null;
  reason: string | null;
  local: { branch: string | null; commit: string; behind: number; ahead: number } | null;
  cleanup: () => void;
}
interface SourceModule {
  resolveRemoteDefault: (repo: string) => { ref: string; commit: string; via: string } | null;
  prepareSource: (root: string, options?: { onDisk?: boolean; fetch?: boolean }) => Source;
}
interface VersionsModule {
  pinnedCommit: (...specs: (string | null)[]) => string | null;
  compareVersions: (a: string, b: string) => number;
  versionMismatches: (input: unknown) => string[];
}
interface RollUpModule {
  rollUp: (input: unknown) => { kind: string; name: string; totals: { files: number }; previews?: Record<string, string[]> }[];
}
interface RenderModule {
  renderHtml: (data: unknown, options?: { proposals?: Record<string, { proposal: string; reason: string }>; tokensCss?: string }) => string;
}

const scripts = path.resolve(__dirname, "../../scripts/usage-audit");
const load = async <T,>(file: string) => (await import(/* @vite-ignore */ path.join(scripts, file))) as T;

const app = mkdtempSync(path.join(tmpdir(), "usage-audit-"));
afterAll(() => rmSync(app, { recursive: true, force: true }));

function write(files: Record<string, string>) {
  for (const [name, source] of Object.entries(files)) {
    const file = path.join(app, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source);
  }
}

write({
  "tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "@/*": ["./*"] } } }),
  "components/wmds.ts": `export { Card, Button as Btn } from "@whatmatters/wmds";\n`,
  "app/page.tsx": [
    `import { Card, Btn } from "@/components/wmds";`,
    `import * as W from "@thewhatmatters/wmds";`,
    `export default function Page() {`,
    `  return <Card><Card.Header /><W.Card.Body><Btn /><W.Badge /></W.Card.Body></Card>;`,
    `}`,
  ].join("\n"),
  "app/hero.tsx": [
    `import { HeroIntro as Intro, cn } from "@thewhatmatters/wmds";`,
    `export const Hero = () => <Intro className={cn("a")} lead="Old prop" />;`,
  ].join("\n"),
  "lib/toast.ts": `export async function boot() {\n  const { Toaster } = await import("@thewhatmatters/wmds");\n  return Toaster;\n}\n`,
  "app/local.tsx": [
    `import { Popover } from "./ui/popover";`,
    `import { StickyHeader } from "@acme/ui";`,
    `// <Card> from WMDS would go here; "Popover" in a string does not count.`,
    `export const Local = () => <Popover label="Card" />;`,
    `export const Other = () => <StickyHeader />;`,
  ].join("\n"),
  "app/ui/popover.tsx": `export function Popover(props: { label: string }) { return <div>{props.label}</div>; }\n`,
  "sections/HeroSplit.tsx": `// WMDS pattern: hero/split (wmds-patterns)\nexport function HeroSplit() { return null; }\n`,
  "node_modules/pkg/index.tsx": `import { Card } from "@thewhatmatters/wmds";\nexport const X = <Card />;\n`,
  "other-worktree/.git": "gitdir: /elsewhere\n",
  "other-worktree/page.tsx": `import { Card } from "@thewhatmatters/wmds";\nexport const X = <Card />;\n`,
});

describe("usage audit scanner", async () => {
  const { scanProject } = await load<ScanModule>("lib/scan.mjs");
  const result = scanProject(app, {
    packageNames: ["@thewhatmatters/wmds", "@whatmatters/wmds"],
    deprecatedProps: [{ on: "HeroIntro", prop: "lead" }],
    patternNames: [{ id: "hero/split", name: "HeroSplit" }],
  });
  const file = (name: string) => result.usage.find((u) => u.file === name);

  it("counts a name only when the file imports it from WMDS: a same-named local or third-party component is not WMDS", () => {
    expect(file("app/local.tsx")).toBeUndefined();
    expect(file("app/ui/popover.tsx")).toBeUndefined();
  });

  it("skips node_modules and nested checkouts", () => {
    expect(result.usage.map((u) => u.file)).toEqual(["app/hero.tsx", "app/page.tsx", "components/wmds.ts", "lib/toast.ts"]);
  });

  it("follows a re-export hub through a tsconfig path alias, keeping the WMDS name", () => {
    expect(file("components/wmds.ts")?.hub).toEqual(["Btn", "Card"]);
    const page = file("app/page.tsx");
    expect(page?.via).toBe("components/wmds.ts");
    expect(page?.names.Button).toEqual({ imports: 1, jsx: 1, refs: 0 });
  });

  it("counts JSX, compound parts and namespace imports", () => {
    const page = file("app/page.tsx");
    expect(page?.names.Card).toEqual({ imports: 1, jsx: 3, refs: 0 });
    expect(page?.names.Badge).toEqual({ imports: 0, jsx: 1, refs: 0 });
    expect(page?.parts).toEqual({ "Card.Body": 1, "Card.Header": 1 });
  });

  it("counts renamed imports, helper references and deprecated props", () => {
    const hero = file("app/hero.tsx");
    expect(hero?.names.HeroIntro).toEqual({ imports: 1, jsx: 1, refs: 0 });
    expect(hero?.names.cn).toEqual({ imports: 1, jsx: 0, refs: 1 });
    expect(hero?.deprecated).toEqual([{ id: "HeroIntro lead", line: 2 }]);
  });

  it("counts a destructured dynamic import", () => {
    expect(file("lib/toast.ts")?.names.Toaster).toEqual({ imports: 1, jsx: 0, refs: 1 });
  });

  it("finds a copied pattern by its Copy code header", () => {
    expect(result.patternFiles).toEqual([{ file: "sections/HeroSplit.tsx", patterns: [{ id: "hero/split", copy: true, jsx: 0 }] }]);
  });
});

describe("usage audit shadcn names", async () => {
  const { resolveWmdsName, compareShadcn, unresolvedWmdsRefs } = await load<AnalyzeModule>("lib/analyze.mjs");
  const component = (name: string, exports: string[], parts: string[] = []) => ({
    name,
    category: null,
    summary: "",
    storybookTitle: `Components/${name}`,
    exports: exports.map((e) => ({ name: e, kind: "component", deprecated: false })),
    parts,
    props: [],
  });
  const inventory = {
    planned: [],
    components: [
      component("Dialog", ["AlertDialog", "Dialog"], ["Dialog.Content"]),
      component("Dropdown", ["Dropdown", "DropdownItem", "DropdownMenu"], ["Dropdown.Item", "Dropdown.Menu"]),
      component("Chip", ["Chip", "ChipFilterGroup"]),
      component("SegmentedControl", ["SegmentedControl"]),
    ],
  };

  it("resolves an export or a part to the component row it belongs to", () => {
    expect(resolveWmdsName(inventory, "Dialog")).toEqual({ name: "Dialog", component: "Dialog", relation: "component", part: null });
    expect(resolveWmdsName(inventory, "DropdownMenu")).toEqual({ name: "DropdownMenu", component: "Dropdown", relation: "part", part: "Dropdown.Menu" });
    expect(resolveWmdsName(inventory, "AlertDialog")).toEqual({ name: "AlertDialog", component: "Dialog", relation: "export", part: null });
    expect(resolveWmdsName(inventory, "ChipFilterGroup").component).toBe("Chip");
  });

  it("reports every cited name that is neither a component nor a part of one", () => {
    const shadcn = {
      components: ["alert-dialog", "dropdown-menu", "toggle-group", "tabs"].map((slug) => ({ slug, label: slug, parts: [], variants: {} })),
    };
    const aliases = {
      "toggle-group": { wmds: ["SegmentedControl", "ChipFilterGroup"] },
      tabs: { wmds: ["Tabz"] },
    };
    const compare = compareShadcn({ inventory, shadcn, aliases });
    expect(compare.rows.find((r) => r.slug === "alert-dialog")?.wmdsRefs[0].component).toBe("Dialog");
    expect(unresolvedWmdsRefs(compare)).toEqual(["tabs → Tabz"]);
  });
});

describe("usage audit shadcn section on this repo", async () => {
  const { compareShadcn, unresolvedWmdsRefs } = await load<AnalyzeModule>("lib/analyze.mjs");
  const { readInventory } = await load<{ readInventory: (root: string) => unknown }>("lib/inventory.mjs");
  const json = (file: string) => JSON.parse(readFileSync(path.join(scripts, file), "utf8"));

  // `readInventory` builds a TypeScript program of the whole library (about 1,000 files with the type
  // declarations it reaches): under a second alone, but CPU-bound, so on a busy CI runner beside the other
  // test files it passed the 5s test timeout. It is setup, so it runs once here with room for a slow runner.
  let inventory: unknown;
  beforeAll(() => {
    inventory = readInventory(path.resolve(scripts, "../.."));
  }, 60_000);

  it("cites only names that are a WMDS component or a part of one (snapshot + aliases)", () => {
    const compare = compareShadcn({ inventory, shadcn: json("shadcn-snapshot.json"), aliases: json("shadcn-aliases.json").aliases });
    expect(unresolvedWmdsRefs(compare)).toEqual([]);
  });
});

describe("usage audit source: remote default branch, else on disk", async () => {
  const { resolveRemoteDefault, prepareSource } = await load<SourceModule>("lib/source.mjs");
  const base = mkdtempSync(path.join(tmpdir(), "usage-audit-git-"));
  afterAll(() => rmSync(base, { recursive: true, force: true }));
  const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };
  const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-C", cwd, ...args], { env, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  const commit = (cwd: string, file: string, text: string) => {
    writeFileSync(path.join(cwd, file), text);
    git(cwd, "add", file);
    git(cwd, "commit", "-q", "-m", file);
  };

  // origin: a repo with main; app: a clone that then falls behind and edits its working tree.
  const origin = path.join(base, "origin");
  mkdirSync(origin);
  git(origin, "init", "-q", "-b", "main");
  commit(origin, "page.tsx", "v1");
  git(base, "clone", "-q", origin, "app");
  const app = path.join(base, "app");
  commit(origin, "page.tsx", "v2 merged");
  writeFileSync(path.join(app, "page.tsx"), "local edit");

  it("fetches and reads origin/HEAD's commit without touching the checkout", () => {
    const localHead = git(app, "rev-parse", "HEAD");
    const source = prepareSource(app);
    try {
      expect([source.mode, source.reason]).toEqual(["remote", null]);
      expect(source.ref).toBe("origin/main");
      expect(source.commit).toBe(git(origin, "rev-parse", "HEAD"));
      expect(readFileSync(path.join(source.dir, "page.tsx"), "utf8")).toBe("v2 merged");
      expect(source.local).toMatchObject({ branch: "main", commit: localHead, behind: 1, ahead: 0 });
    } finally {
      source.cleanup();
    }
    expect(existsSync(source.dir)).toBe(false);
    expect(git(app, "rev-parse", "HEAD")).toBe(localHead);
    expect(readFileSync(path.join(app, "page.tsx"), "utf8")).toBe("local edit");
  });

  it("falls back from origin/HEAD to origin/main, then origin/master", () => {
    git(app, "symbolic-ref", "--delete", "refs/remotes/origin/HEAD");
    expect(resolveRemoteDefault(app)).toMatchObject({ ref: "origin/main", via: "fallback" });
    git(app, "update-ref", "refs/remotes/origin/master", "refs/remotes/origin/main");
    git(app, "update-ref", "-d", "refs/remotes/origin/main");
    expect(resolveRemoteDefault(app)).toMatchObject({ ref: "origin/master", via: "fallback" });
    git(app, "update-ref", "-d", "refs/remotes/origin/master");
    expect(resolveRemoteDefault(app)).toBeNull();
    expect(prepareSource(app, { fetch: false })).toMatchObject({ mode: "on-disk", dir: app, reason: "no origin/HEAD, origin/main or origin/master" });
  });

  it("reads the folder on disk when it isn't a repo, has no origin, the fetch fails, or --on-disk", () => {
    const plain = path.join(base, "plain");
    mkdirSync(plain);
    expect(prepareSource(plain)).toMatchObject({ mode: "on-disk", dir: plain, reason: "not a git repository" });
    const lonely = path.join(base, "lonely");
    mkdirSync(lonely);
    git(lonely, "init", "-q", "-b", "main");
    expect(prepareSource(lonely)).toMatchObject({ mode: "on-disk", reason: "no remote named origin" });
    git(app, "remote", "set-url", "origin", path.join(base, "gone"));
    expect(prepareSource(app)).toMatchObject({ mode: "on-disk", reason: "git fetch failed (offline or no access)" });
    expect(prepareSource(origin, { onDisk: true })).toMatchObject({ mode: "on-disk", reason: "--on-disk" });
  });
});

describe("usage audit version check and previews", async () => {
  const { pinnedCommit, compareVersions, versionMismatches } = await load<VersionsModule>("lib/versions.mjs");
  const { rollUp } = await load<RollUpModule>("lib/analyze.mjs");

  it("reads the commit of a git pin and compares release versions", () => {
    expect(pinnedCommit("git+ssh://git@github.com/thewhatmatters/wmds.git#7515025b0beb9537d0a0f91b1d5dac6f732234e0")).toBe("7515025b0beb9537d0a0f91b1d5dac6f732234e0");
    expect(pinnedCommit("https://registry.npmjs.org/@thewhatmatters/wmds/-/wmds-0.6.0.tgz", "0.6.0")).toBeNull();
    expect(compareVersions("0.4.55", "0.4.9")).toBeGreaterThan(0);
    expect(compareVersions("0.6.0", "0.6.0")).toBe(0);
  });

  it("notes a component used where the resolved WMDS predates it, for a human", () => {
    const inventory = { components: [{ name: "Popover", tier: "organism", addedIn: "0.6.0" }, { name: "Card", tier: "molecule", addedIn: null }] };
    const usage = [
      { kind: "component", name: "Popover", projects: { app: { fileList: ["share.tsx"] } } },
      { kind: "component", name: "Card", projects: { app: { fileList: ["card.tsx"] } } },
    ];
    const projects = [{ name: "app", packageFor: () => ({ dir: ".", installed: { version: "0.5.0", commit: null, label: "0.5.0" } }) }];
    expect(versionMismatches({ projects, inventory, usage, wmdsRoot: scripts })).toEqual([
      "app: Popover is counted as used in share.tsx, but the project resolves WMDS 0.5.0 and Popover first shipped in 0.6.0. Check the import or the version.",
    ]);
  });

  it("lists a pattern shown in a preview project without counting it as a copy", () => {
    const scan = (patternFiles: unknown) => ({ usage: [], patternFiles });
    const hit = { patterns: [{ id: "hero/split", copy: true, jsx: 1 }] };
    const usage = rollUp({
      inventory: { components: [], utilities: [], exportIndex: {} },
      patterns: [{ id: "hero/split" }],
      projects: [
        { name: "previews", kind: "app", preview: true, scan: scan([{ file: "a.jsx", ...hit }]) },
        { name: "site", kind: "app", preview: false, scan: scan([{ file: "hero.tsx", ...hit }]) },
      ],
    });
    const item = usage.find((u) => u.kind === "pattern");
    expect(item?.totals.files).toBe(1);
    expect(Object.keys((item as unknown as { projects: object }).projects)).toEqual(["site"]);
    expect(item?.previews).toEqual({ previews: ["a.jsx"] });
  });
});

describe("usage audit time in US Central", async () => {
  const { formatCentral, centralDay } = await load<TimeModule>("lib/time.mjs");

  it("uses CST (UTC−6) in winter", () => {
    expect(formatCentral("2026-12-17T22:34:00.000Z")).toBe("December 17, 2026, 4:34 PM CT");
  });

  it("uses CDT (UTC−5) in summer", () => {
    expect(formatCentral("2026-07-04T17:05:00.000Z")).toBe("July 4, 2026, 12:05 PM CT");
  });

  it("switches on the daylight-saving dates", () => {
    // 2026-03-08: 2:00 AM CST jumps to 3:00 AM CDT.
    expect(formatCentral("2026-03-08T07:59:00.000Z")).toBe("March 8, 2026, 1:59 AM CT");
    expect(formatCentral("2026-03-08T08:00:00.000Z")).toBe("March 8, 2026, 3:00 AM CT");
    // 2026-11-01: 2:00 AM CDT falls back to 1:00 AM CST, so 1:30 AM happens twice.
    expect(formatCentral("2026-11-01T06:30:00.000Z")).toBe("November 1, 2026, 1:30 AM CT");
    expect(formatCentral("2026-11-01T07:30:00.000Z")).toBe("November 1, 2026, 1:30 AM CT");
  });

  it("gives the Central date, not the UTC one", () => {
    expect(centralDay("2027-01-01T03:00:00.000Z")).toBe("2026-12-31");
  });
});

describe("usage audit render", async () => {
  const { renderHtml } = await load<RenderModule>("render.mjs");
  const data = {
    generatedAt: "2026-07-01T15:00:00.000Z",
    wmds: { package: "@thewhatmatters/wmds", version: "0.0.0", commit: "abc" },
    projects: [{ name: "app", path: "~/app", kind: "app", scanned: true, git: null, wmdsDependency: null, wmdsInstalled: null, filesScanned: 1, filesUsingWmds: 1, reexportHubs: [] }],
    inventory: { components: [{ name: "Card", tier: "molecule", category: "Container" }] },
    patterns: [],
    usage: [{ kind: "component", name: "Card", projects: { app: { files: 1, imports: 1, jsx: 1, refs: 0, lastTouched: null, fileList: ["a.tsx"] } }, totals: { projects: 1, files: 1, imports: 1, jsx: 1, refs: 0 } }],
    flags: [
      { id: "used-once:component:Card", type: "used-once", kind: "component", items: ["Card"], detail: "One file." },
      { id: "unused:component:Meter", type: "unused", kind: "component", items: ["Meter"], detail: "None." },
    ],
    heuristics: { nearDuplicate: {}, notes: [] },
    shadcn: null,
    notes: [],
  };
  const html = renderHtml(data, { proposals: { "used-once:component:Card": { proposal: "keep", reason: "Core." } } });

  it("is the same page for the same JSON", () => {
    expect(renderHtml(data, { proposals: { "used-once:component:Card": { proposal: "keep", reason: "Core." } } })).toBe(html);
  });

  it("puts the refreshed time in Central under the title", () => {
    expect(html).toContain("<h1>WMDS usage audit</h1>\n<p class=\"refreshed\">Last refreshed July 1, 2026, 10:00 AM CT · updated monthly</p>");
  });

  it("merges proposals and marks the rest not reviewed", () => {
    expect(html).toContain('<span class="badge keep">keep</span>');
    expect(html).toContain('<span class="badge not-reviewed">not reviewed</span>');
  });

  it("requests nothing from the network", () => {
    expect(html).not.toMatch(/(src|href)=["']?(https?:)?\/\//);
    expect(html).not.toMatch(/@import|url\(/);
  });
});
