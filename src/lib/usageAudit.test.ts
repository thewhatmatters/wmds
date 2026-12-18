import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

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

  it("cites only names that are a WMDS component or a part of one (snapshot + aliases)", () => {
    const compare = compareShadcn({ inventory: readInventory(path.resolve(scripts, "../..")), shadcn: json("shadcn-snapshot.json"), aliases: json("shadcn-aliases.json").aliases });
    expect(unresolvedWmdsRefs(compare)).toEqual([]);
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
