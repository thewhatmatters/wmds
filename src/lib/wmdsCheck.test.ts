import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { autofillTokens } from "../components/atoms/Input/autofillFields";

const script = path.resolve(__dirname, "../../bin/wmds-check.mjs");
const app = mkdtempSync(path.join(tmpdir(), "wmds-check-"));

interface Finding {
  file: string;
  line: number;
  rule: string;
  severity: "error" | "warn";
}

function check(files: Record<string, string>, extra: string[] = []) {
  rmSync(path.join(app, "src"), { recursive: true, force: true });
  for (const [name, source] of Object.entries(files)) {
    const file = path.join(app, "src", name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source);
  }
  let stdout: string;
  let status = 0;
  try {
    stdout = execFileSync("node", [script, "--json", ...extra], { cwd: app, encoding: "utf8" });
  } catch (error) {
    const failed = error as { stdout: string; status: number };
    stdout = failed.stdout;
    status = failed.status;
  }
  const report = JSON.parse(stdout) as { findings: Finding[]; errors: number; warnings: number; scanned: number };
  return { ...report, status, rules: report.findings.map((finding) => finding.rule) };
}

afterAll(() => rmSync(app, { recursive: true, force: true }));
writeFileSync(path.join(app, "package.json"), '{ "name": "app", "private": true }');

describe("wmds-check", () => {
  describe("shipped patterns", () => {
    const folder = path.resolve(__dirname, "../../docs/patterns");
    const names = readdirSync(folder).filter((name) => name.endsWith(".tsx"));
    const shipped = Object.fromEntries(names.map((name) => [name, readFileSync(path.join(folder, name), "utf8")]));
    const describeFinding = (finding: Finding & { message?: string }) =>
      `${path.basename(finding.file)}:${finding.line} ${finding.rule} ${finding.message ?? ""}`.trim();

    /**
     * Warnings a shipped pattern is known to carry, by file. Each entry is a debt to pay in the
     * system (a missing type step, a missing prop), then delete here. Never add an error.
     */
    const knownWarnings: Record<string, string[]> = {
      // The FAQ's 12px mono item numbers: WMDS has no small mono figure step yet.
      "components-accordion--faq-reading.tsx": ["raw-type", "raw-type", "raw-type"],
    };

    it("pass wmds-check: what we tell people to copy must pass the check that guards it", () => {
      expect(names.length).toBeGreaterThan(100);
      const result = check(shipped);
      expect(result.scanned).toBe(names.length);
      expect(result.findings.filter((finding) => finding.severity === "error").map(describeFinding)).toEqual([]);
      expect(result.status).toBe(0);
    });

    it("carry no warning beyond the known list, and the list holds nothing already fixed", () => {
      const warnings: Record<string, string[]> = {};
      for (const finding of check(shipped).findings) {
        if (finding.severity !== "warn") continue;
        (warnings[path.basename(finding.file)] ??= []).push(finding.rule);
      }
      expect(warnings).toEqual(knownWarnings);
    });

    it("fails a pattern that overrides a component's ink or sets a raw size", () => {
      // The ruled footer as it shipped up to 0.4.52: the check must catch it again.
      const name = "components-footerreveal--ruled-grid-footer-pattern.tsx";
      const before = shipped[name]
        .replaceAll('tone="brand"', 'className="!text-brand"')
        .replace("md:text-[length:var(--font-size-7xl)]", "md:text-[4rem]");
      expect(before).not.toBe(shipped[name]);
      const result = check({ [name]: before });
      expect(result.rules.filter((rule) => rule === "important-override")).toHaveLength(3);
      expect(result.rules).toContain("raw-type");
      expect(result.status).toBe(1);
    });
  });

  it("passes WMDS components with layout-only className", () => {
    const result = check({
      "page.tsx": `import { Button } from "@thewhatmatters/wmds";
export function Page() {
  return <main className="grid-page"><Button role="primary" className="mt-4 w-full">Go</Button></main>;
}`,
    });
    expect(result.findings).toEqual([]);
    expect(result.status).toBe(0);
  });

  it("flags raw controls, ! overrides, and raw colors as errors", () => {
    const result = check({
      "bad.tsx": `import { Button } from "@thewhatmatters/wmds";
export function Bad() {
  return (
    <div style={{ color: "#ff0000" }}>
      <button type="button">Raw</button>
      <Button role="ghost" layout="row" className="!w-auto !gap-1.5">Row</Button>
      <input type="hidden" name="token" />
    </div>
  );
}`,
    });
    expect(result.rules).toEqual(expect.arrayContaining(["raw-control", "important-override", "raw-color"]));
    expect(result.findings.filter((finding) => finding.rule === "raw-control")).toHaveLength(1);
    expect(result.status).toBe(1);
  });

  it("warns on raw type and motion values, and fails past --max-warnings", () => {
    const files = {
      "copy.tsx": `export function Copy() {
  return <p className="text-sm duration-[300ms]">Hello</p>;
}`,
    };
    const lenient = check(files);
    expect(lenient.rules).toEqual(["raw-type", "raw-motion"]);
    expect(lenient.status).toBe(0);
    expect(check(files, ["--max-warnings", "0"]).status).toBe(1);
  });

  it("does not read a character reference as a color", () => {
    const result = check({
      "quote.tsx": `export function Quote() {
  return <p className="type-body" title="We&#039;ll write back">We&#039;ll write back &#x27;soon&#x27;</p>;
}`,
    });
    expect(result.findings).toEqual([]);
  });

  it("honors wmds-check-ignore comments", () => {
    const result = check({
      "ignored.tsx": `export function Upload() {
  // wmds-check-ignore raw-control native file picker until WMDS ships FileInput
  return <input type="file" />;
}`,
    });
    expect(result.findings).toEqual([]);
  });

  describe("pasted patterns", () => {
    const id = "components-demo--pattern-card";
    const header = `// @thewhatmatters/wmds@9.9.9 · Storybook: Components/Demo → Pattern — card
// Storybook: http://localhost:6006/?path=/story/${id}
// Show code — paste into your app`;
    const shipped = `${header}
import { Button, Card } from "@thewhatmatters/wmds";

const services = [
  { value: "brand", label: "Brand identity" },
  { value: "web", label: "Web experiences" },
];

const rowClasses = "flex items-center gap-3 border-b border-border py-3";

/** A card of services. */
export function ServicesCard({ onPick }: { onPick: (value: string) => void }) {
  return (
    <Card className="w-full">
      <h2 className="type-subheading text-fg">What we make</h2>
      {services.map((service) => (
        <div key={service.value} className={rowClasses}>
          <Button role="secondary" onClick={() => onPick(service.value)}>
            {service.label}
          </Button>
        </div>
      ))}
    </Card>
  );
}
`;

    function installPackage() {
      const root = path.join(app, "node_modules", "@thewhatmatters", "wmds");
      mkdirSync(path.join(root, "docs", "patterns"), { recursive: true });
      writeFileSync(path.join(root, "package.json"), '{ "name": "@thewhatmatters/wmds", "version": "9.9.9" }');
      writeFileSync(path.join(root, "docs", "patterns", `${id}.tsx`), shipped);
    }

    afterAll(() => rmSync(path.join(app, "node_modules"), { recursive: true, force: true }));

    it("passes a pattern pasted with its own content, data, and handlers", () => {
      installPackage();
      const pasted = shipped
        .replace('{ value: "web", label: "Web experiences" },', '{ value: "web", label: "Websites" },\n  { value: "apps", label: "Apps" },')
        .replace("What we make", "What we&apos;re making")
        .replace("onPick(service.value)", "onPick(service.value.toUpperCase())")
        .replace("export function ServicesCard", "export function SiteServices")
        .replace("/** A card of services. */", "/** Our services, on the homepage. */");
      const result = check({ "services.tsx": pasted }, ["--max-warnings", "0"]);
      expect(result.findings).toEqual([]);
      expect(result.status).toBe(0);
    });

    it("flags changed classes, class constants, and markup as drift", () => {
      installPackage();
      const classes = check({ "services.tsx": shipped.replace('className="w-full"', 'className="w-full bg-brand"') });
      expect(classes.rules).toEqual(["pattern-drift"]);
      const constant = check({ "services.tsx": shipped.replace("gap-3 border-b", "gap-6 border-b") });
      expect(constant.rules).toEqual(["pattern-drift"]);
      const markup = check({
        "services.tsx": shipped.replace("</h2>", "</h2>\n      <p>Pick one.</p>"),
      });
      expect(markup.rules).toEqual(["pattern-drift"]);
      expect(markup.findings[0]).toMatchObject({ severity: "warn" });
    });

    it("finds the header under a use client directive", () => {
      installPackage();
      // A directive above the header must not hide the file from the pattern rules.
      const clean = check({ "services.tsx": `"use client";\n\n${shipped}` }, ["--max-warnings", "0"]);
      expect(clean.findings).toEqual([]);
      const drifted = check({
        "services.tsx": `'use client'\n${shipped.replace('className="w-full"', 'className="w-full bg-brand"')}`,
      });
      expect(drifted.rules).toEqual(["pattern-drift"]);
      expect(drifted.findings[0]).toMatchObject({ line: 2 });
      const stale = check({ "services.tsx": `"use client";\n${shipped.replace("wmds@9.9.9", "wmds@9.9.8")}` });
      expect(stale.rules).toEqual(["pattern-stale"]);
    });
  });

  describe("styles-with-tailwind", () => {
    it("flags the prebuilt styles.css in an app that runs its own Tailwind", () => {
      const result = check({
        "app/globals.css": '@import "tailwindcss";\n',
        "app/layout.tsx": 'import "@thewhatmatters/wmds/styles.css";\nimport "./globals.css";\n',
      });
      expect(result.rules).toEqual(["styles-with-tailwind"]);
      expect(result.findings[0]).toMatchObject({ file: path.join("src", "app", "layout.tsx"), line: 1, severity: "error" });
    });

    it("passes theme.css from the Tailwind entry, and styles.css in an app without Tailwind", () => {
      expect(
        check({ "app/globals.css": '@import "tailwindcss";\n@import "@thewhatmatters/wmds/theme.css";\n' }).rules,
      ).toEqual([]);
      expect(check({ "app/layout.tsx": 'import "@thewhatmatters/wmds/styles.css";\n' }).rules).toEqual([]);
    });
  });

  describe("brand-contrast", () => {
    // The reference client from the offer sheet ("Theme a client" story).
    const brand = `:root {
  --color-primary: #b33a1c;
  --color-on-primary: #fff6ea;
  --color-brand-surface: #120d08;
  --color-on-brand-surface: #f3e3c3;
  --color-on-brand-surface-muted: #a89a80;
  --color-field: #e2522b;
  --color-on-field: #120d08;
}
[data-theme="dark"] {
  --color-primary: #e86a3e;
  --color-on-primary: #120d08;
}`;

    it("passes brand-kit pairs that clear 4.5:1", () => {
      const result = check({ "brand.css": brand });
      expect(result.findings).toEqual([]);
    });

    it("fails an on-colour or muted step under 4.5:1, on its own line", () => {
      const result = check({
        "brand.css": brand.replace("--color-on-brand-surface-muted: #a89a80", "--color-on-brand-surface-muted: #5c5346"),
      });
      expect(result.rules).toEqual(["brand-contrast"]);
      expect(result.findings[0]).toMatchObject({ file: path.join("src", "brand.css"), line: 6, severity: "error" });
      expect(result.status).toBe(1);
    });

    it("checks the inverse band's own primary pair", () => {
      const result = check({
        "brand.css": `:root {\n  --color-brand-surface-primary: #e86a3e;\n  --color-on-brand-surface-primary: #f3e3c3;\n}`,
      });
      expect(result.rules).toEqual(["brand-contrast"]);
      expect(result.findings[0]).toMatchObject({ line: 3 });
    });

    it("reads each rule on its own, including inside @media", () => {
      const result = check({
        "brand.css": `@media (prefers-color-scheme: dark) {\n  :root { --color-field: #e2522b; --color-on-field: #ffffff; }\n}`,
      });
      expect(result.rules).toEqual(["brand-contrast"]);
      expect(result.findings[0]).toMatchObject({ line: 2 });
    });

    it("passes a light paper with its own ink, muted step and rule", () => {
      const result = check({
        "brand.css": `:root {\n  --color-paper: #f4ecd8;\n  --color-on-paper: #2a1a12;\n  --color-on-paper-muted: #5e4c3e;\n  --color-paper-rule: #d9c9a6;\n}`,
      });
      expect(result.findings).toEqual([]);
    });

    it("checks a paper set alone against the WMDS ink and the muted step derived from it", () => {
      expect(check({ "brand.css": `:root { --color-paper: #f4ecd8; }` }).findings).toEqual([]);
      // A mid-tone page: the ink still reads, the derived muted step (72% of it) doesn't.
      const result = check({ "brand.css": `:root {\n  --color-paper: #9a8f7c;\n}` });
      expect(result.rules).toEqual(["brand-contrast"]);
      expect(result.findings[0]).toMatchObject({ line: 2, severity: "error" });
    });

    it("fails paper text under 4.5:1 on its own line, and light ink that would vanish on a white card", () => {
      const muted = check({
        "brand.css": `:root {\n  --color-paper: #f4ecd8;\n  --color-on-paper: #2a1a12;\n  --color-on-paper-muted: #a8977f;\n}`,
      });
      expect(muted.rules).toEqual(["brand-contrast"]);
      expect(muted.findings[0]).toMatchObject({ line: 4 });
      // A dark page with light ink belongs on Band tone="inverse": cards stay white in the light theme.
      const dark = check({ "brand.css": `:root {\n  --color-paper: #1a1410;\n  --color-on-paper: #f4ecd8;\n}` });
      expect(dark.rules).toEqual(["brand-contrast"]);
      expect(dark.findings[0]).toMatchObject({ line: 3 });
    });

    it("skips paper steps it cannot resolve", () => {
      const result = check({
        "brand.css": `:root { --color-paper: #9a8f7c; --color-on-paper: var(--ink); --color-on-paper-muted: color-mix(in srgb, black 50%, white); }
.x { --color-on-paper: #ffffff; }`,
      });
      expect(result.findings).toEqual([]);
    });

    it("skips pairs it cannot resolve: a var(), a mix, or one side in another rule", () => {
      const result = check({
        "brand.css": `:root { --color-field: var(--color-primary); --color-on-field: #ffffff; }
.x { --color-field: #ffffff; }
.y { --color-on-field: #ffffff; --color-field: color-mix(in srgb, white 50%, black); }`,
      });
      expect(result.findings).toEqual([]);
    });
  });

  describe("badge-on-autofill", () => {
    it("fails a badge inside an autofill field", () => {
      const result = check({
        "form.tsx": `import { Badge, Input } from "@thewhatmatters/wmds";
export function Form() {
  return (
    <>
      <Input label="Email" type="email" autoComplete="email" endBadge={<Badge size="sm">Optional</Badge>} />
      <Input
        label="Postcode"
        autoComplete="shipping postal-code"
        endBadge={<Badge size="sm">Required</Badge>}
      />
    </>
  );
}`,
      });
      expect(result.rules).toEqual(["badge-on-autofill", "badge-on-autofill"]);
      expect(result.findings.map((finding) => finding.line)).toEqual([5, 6]);
    });

    it("passes a badge on a non-autofill field, and an autofill field with the word in its label", () => {
      const result = check({
        "form.tsx": `import { Badge, Input } from "@thewhatmatters/wmds";
export function Form() {
  return (
    <>
      <Input label="Your website" type="url" autoComplete="url" endBadge={<Badge size="sm">Optional</Badge>} />
      <Input label="Company (optional)" autoComplete="organization" />
    </>
  );
}`,
      });
      expect(result.findings).toEqual([]);
    });

    it("keeps the same autofill list as Input", () => {
      const source = readFileSync(path.resolve(__dirname, "../../bin/wmds-check.mjs"), "utf8");
      const list = source.match(/const autofillTokens = \[([\s\S]*?)\];/)?.[1] ?? "";
      expect([...list.matchAll(/"([^"]+)"/g)].map((match) => match[1])).toEqual([...autofillTokens]);
    });
  });

  describe("missing-label", () => {
    it("fails a WMDS field with no label, across lines", () => {
      const result = check({
        "form.tsx": `import { Input, Search } from "@thewhatmatters/wmds";
export function Form() {
  return (
    <>
      <Input
        type="email"
        onChange={(event) => console.log(event.target.value)}
      />
      <Search actionLabel="Search" />
    </>
  );
}`,
      });
      expect(result.rules).toEqual(["missing-label", "missing-label"]);
      expect(result.findings.map((finding) => finding.line)).toEqual([5, 9]);
    });

    it("passes a visible label, a hidden one, a labelledby and a spread", () => {
      const result = check({
        "form.tsx": `import { Input, Search, TextArea } from "@thewhatmatters/wmds";
export function Form(props) {
  return (
    <>
      <Input label="Email" type="email" />
      <Search label="Search the docs" actionLabel="Search" />
      <TextArea aria-labelledby="notes-heading" />
      <Input {...props} />
    </>
  );
}`,
      });
      expect(result.findings).toEqual([]);
    });
  });

  describe("status-without-message", () => {
    it("fails an error or warning status with no message, across lines", () => {
      const result = check({
        "form.tsx": `import { Input } from "@thewhatmatters/wmds";
export function Form() {
  return (
    <Input
      label="Email"
      status="error"
      onChange={(event) => console.log(event.target.value)}
    />
  );
}`,
      });
      expect(result.rules).toEqual(["status-without-message"]);
      expect(result.findings[0]).toMatchObject({ line: 6, severity: "error" });
    });

    it("leaves a Badge or Button status alone: its label is the message", () => {
      const result = check({
        "status.tsx": `import { Badge, Button } from "@thewhatmatters/wmds";
export function Status() {
  return (
    <>
      <Badge status="warning" dot>
        Needs a look
      </Badge>
      <Button status="error" statusLabels={{ error: "Couldn't copy" }}>Copy</Button>
    </>
  );
}`,
      });
      expect(result.findings).toEqual([]);
    });

    it("passes a status with a message, and a status-only success tick", () => {
      const result = check({
        "form.tsx": `import { Input } from "@thewhatmatters/wmds";
export function Form() {
  return (
    <>
      <Input label="Email" status="error" message="Enter an email address, like name@example.com" />
      <Input label="Website" status="success" />
    </>
  );
}`,
      });
      expect(result.findings).toEqual([]);
    });
  });
});
