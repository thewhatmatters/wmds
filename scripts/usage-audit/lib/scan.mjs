/**
 * Scans one project's source for WMDS use with the TypeScript parser (syntax only, no type checker).
 *
 * Counted:
 * - `import { Card } from "@thewhatmatters/wmds"` (or any alias in `packageNames`), renamed imports
 *   (`import { Card as Box }`) and namespace imports (`import * as W` → `W.Card`);
 * - `const { Card } = await import("@thewhatmatters/wmds")`;
 * - re-export hubs: a file that does `export { Card } from "@thewhatmatters/wmds"` (or `export *`)
 *   and the files that import from that hub through a relative path or a tsconfig `paths` alias;
 * - JSX elements (`<Card>`, `<Card.Header>`, `<W.Card.Header>`), other references to the binding,
 *   and props on those elements (for deprecated props).
 *
 * Not counted: `require()`, imports built from strings at run time, MDX, CSS imports, components
 * passed through props or context from a file that does not import them itself.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

export const sourceExtensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts"];

export const defaultSkipDirs = [
  "node_modules", ".git", ".next", "dist", "build", "out", "coverage", ".turbo", ".vercel",
  "storybook-static", ".cache", ".output", ".svelte-kit", ".expo", ".wrangler", "ios", "android",
];

/** Every source file under `root`, sorted; skips build output and nested repos / worktrees. */
export function listSourceFiles(root, { skipDirs = defaultSkipDirs, exclude = [] } = {}) {
  const skip = new Set(skipDirs);
  const files = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(root, full).split(path.sep).join("/");
      if (exclude.some((prefix) => rel === prefix || rel.startsWith(`${prefix}/`))) continue;
      if (entry.isDirectory()) {
        if (skip.has(entry.name)) continue;
        // A nested checkout (git worktree or submodule) is another repo's copy: not this project.
        if (existsSync(path.join(full, ".git"))) continue;
        walk(full);
      } else if (entry.isFile() && sourceExtensions.includes(path.extname(entry.name)) && !entry.name.endsWith(".d.ts")) {
        files.push(full);
      }
    }
  };
  walk(root);
  return files.sort();
}

/** tsconfig/jsconfig `paths` of the project root, as [prefix, [targets]] for `@/*`-style aliases. */
export function readPathAliases(root) {
  for (const name of ["tsconfig.json", "jsconfig.json"]) {
    const file = path.join(root, name);
    if (!existsSync(file)) continue;
    const config = ts.readConfigFile(file, ts.sys.readFile).config ?? {};
    const options = config.compilerOptions ?? {};
    const base = path.resolve(root, options.baseUrl ?? ".");
    return Object.entries(options.paths ?? {}).map(([key, targets]) => ({
      prefix: key.replace(/\*$/, ""),
      wildcard: key.endsWith("*"),
      targets: targets.map((t) => path.resolve(base, t.replace(/\*$/, ""))),
    }));
  }
  return [];
}

function resolveFile(candidate) {
  const tries = [candidate, ...sourceExtensions.map((ext) => candidate + ext), ...sourceExtensions.map((ext) => path.join(candidate, `index${ext}`))];
  // `./x.js` written for a `./x.ts` source.
  const stripped = candidate.replace(/\.(m|c)?jsx?$/, "");
  if (stripped !== candidate) tries.push(...sourceExtensions.map((ext) => stripped + ext));
  for (const t of tries) {
    try {
      if (statSync(t).isFile()) return t;
    } catch {
      // next
    }
  }
  return null;
}

export function resolveSpecifier(from, spec, aliases) {
  if (spec.startsWith(".")) return resolveFile(path.resolve(path.dirname(from), spec));
  for (const alias of aliases) {
    if (alias.wildcard ? spec.startsWith(alias.prefix) : spec === alias.prefix) {
      const rest = alias.wildcard ? spec.slice(alias.prefix.length) : "";
      for (const target of alias.targets) {
        const hit = resolveFile(path.join(target, rest));
        if (hit) return hit;
      }
    }
  }
  return null;
}

function scriptKind(file) {
  const ext = path.extname(file);
  if (ext === ".tsx") return ts.ScriptKind.TSX;
  if (ext === ".jsx" || ext === ".js" || ext === ".mjs" || ext === ".cjs") return ts.ScriptKind.JSX;
  return ts.ScriptKind.TS;
}

function parse(file) {
  const text = readFileSync(file, "utf8");
  return { text, sf: ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, scriptKind(file)) };
}

const isWmdsSpec = (spec, packageNames) => packageNames.includes(spec);
const isWmdsSubpath = (spec, packageNames) => packageNames.some((p) => spec.startsWith(`${p}/`));

/**
 * Pass 1 — module facts per file: imports (spec + names), re-exports, dynamic-import destructuring.
 */
function moduleFacts(sf) {
  const imports = []; // { spec, named: [{ imported, local }], namespace?: local, typeOnly }
  const reexports = []; // { spec, named: [{ imported, exported }] | null (star) }
  const localExports = []; // `export { X }` of an imported binding
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
      const clause = stmt.importClause;
      const entry = { spec: stmt.moduleSpecifier.text, named: [], namespace: null };
      if (clause?.name) entry.named.push({ imported: "default", local: clause.name.text });
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) entry.namespace = bindings.name.text;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const el of bindings.elements) entry.named.push({ imported: (el.propertyName ?? el.name).text, local: el.name.text });
      }
      imports.push(entry);
    } else if (ts.isExportDeclaration(stmt)) {
      if (stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier)) {
        const named = stmt.exportClause && ts.isNamedExports(stmt.exportClause)
          ? stmt.exportClause.elements.map((el) => ({ imported: (el.propertyName ?? el.name).text, exported: el.name.text }))
          : null;
        reexports.push({ spec: stmt.moduleSpecifier.text, named });
      } else if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) localExports.push({ local: (el.propertyName ?? el.name).text, exported: el.name.text });
      }
    }
  }
  // `const { A, B: C } = await import("pkg")`
  const visit = (node) => {
    if (
      ts.isVariableDeclaration(node) && node.initializer && ts.isObjectBindingPattern(node.name)
    ) {
      let init = node.initializer;
      if (ts.isAwaitExpression(init)) init = init.expression;
      if (ts.isCallExpression(init) && init.expression.kind === ts.SyntaxKind.ImportKeyword && init.arguments[0] && ts.isStringLiteral(init.arguments[0])) {
        const named = node.name.elements
          .filter((el) => ts.isIdentifier(el.name))
          .map((el) => ({ imported: el.propertyName && ts.isIdentifier(el.propertyName) ? el.propertyName.text : el.name.text, local: el.name.text }));
        imports.push({ spec: init.arguments[0].text, named, namespace: null, dynamic: true });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return { imports, reexports, localExports };
}

/**
 * Scans a project. `isKnown(name)` says whether a name is a current WMDS export.
 * Returns per-file usage keyed by WMDS export name, plus hubs, CSS imports and unknown names.
 */
export function scanProject(root, { packageNames, exclude = [], skipDirs, isKnown = () => true, deprecatedProps = [], patternNames = [] }) {
  const files = listSourceFiles(root, { skipDirs, exclude });
  const aliases = readPathAliases(root);
  const parsed = new Map();
  for (const file of files) {
    try {
      const { text, sf } = parse(file);
      parsed.set(file, { text, sf, facts: moduleFacts(sf) });
    } catch {
      // Unparseable file: skipped.
    }
  }

  // Hubs: file → Map(exportedName → wmdsName) | "*" (re-exports everything).
  const hubs = new Map();
  const hubTarget = (from, spec) => {
    if (isWmdsSpec(spec, packageNames)) return { star: true, map: null };
    const resolved = resolveSpecifier(from, spec, aliases);
    if (resolved && hubs.has(resolved)) return hubs.get(resolved);
    return null;
  };
  const lookup = (hub, name) => (hub.star ? name : hub.map.get(name) ?? null);
  for (let changed = true, rounds = 0; changed && rounds < 10; rounds++) {
    changed = false;
    for (const [file, { facts }] of parsed) {
      const map = new Map(hubs.get(file)?.map ?? []);
      let star = hubs.get(file)?.star ?? false;
      for (const re of facts.reexports) {
        const target = hubTarget(file, re.spec);
        if (!target) continue;
        if (!re.named) {
          if (target.star) star = true;
          else for (const [k, v] of target.map) map.set(k, v);
        } else {
          for (const { imported, exported } of re.named) {
            const w = lookup(target, imported);
            if (w) map.set(exported, w);
          }
        }
      }
      // `import { X } from wmds; export { X }`
      const wmdsLocals = new Map();
      for (const imp of facts.imports) {
        const target = hubTarget(file, imp.spec);
        if (!target) continue;
        for (const { imported, local } of imp.named) {
          const w = lookup(target, imported);
          if (w) wmdsLocals.set(local, w);
        }
      }
      for (const { local, exported } of facts.localExports) if (wmdsLocals.has(local)) map.set(exported, wmdsLocals.get(local));
      if (star || map.size) {
        const before = hubs.get(file);
        const next = { star, map };
        if (!before || before.star !== star || before.map.size !== map.size) changed = true;
        hubs.set(file, next);
      }
    }
  }
  const hubStar = (hub) => hub.star && !hub.map.size;

  const deprecatedByTag = new Map(); // "Card.Header" → [{ prop, nested }]
  for (const d of deprecatedProps) {
    const [top, nested] = d.prop.split(".");
    const list = deprecatedByTag.get(d.on) ?? [];
    list.push({ prop: top, nested: nested ?? null, label: `${d.on} ${d.prop}` });
    deprecatedByTag.set(d.on, list);
  }

  const usage = []; // per file
  const subpathImports = new Set();
  const unknown = new Map();
  const patternFiles = [];
  for (const [file, { text, sf, facts }] of parsed) {
    const rel = path.relative(root, file).split(path.sep).join("/");
    const bindings = new Map(); // local → wmds name
    const namespaces = new Set();
    let via = null;
    for (const imp of facts.imports) {
      if (isWmdsSubpath(imp.spec, packageNames)) {
        subpathImports.add(imp.spec.replace(/^@[^/]+\/[^/]+/, ""));
        continue;
      }
      const target = hubTarget(file, imp.spec);
      if (!target) continue;
      if (!isWmdsSpec(imp.spec, packageNames)) via = path.relative(root, resolveSpecifier(file, imp.spec, aliases)).split(path.sep).join("/");
      if (imp.namespace && target.star) namespaces.add(imp.namespace);
      for (const { imported, local } of imp.named) {
        const w = lookup(target, imported);
        if (w) bindings.set(local, w);
      }
    }
    const isHub = hubs.has(file);
    const counts = new Map(); // wmds name → { imports, jsx, refs }
    const bump = (name, field, by = 1) => {
      const c = counts.get(name) ?? { imports: 0, jsx: 0, refs: 0 };
      c[field] += by;
      counts.set(name, c);
    };
    for (const w of bindings.values()) bump(w, "imports");
    const parts = new Map(); // "Card.Header" → jsx count
    const deprecatedHits = [];

    const tagTarget = (tagName) => {
      // Returns [wmdsName, partPath] for <X>, <X.Y.Z>, <W.X.Y>.
      const chain = [];
      let node = tagName;
      while (ts.isPropertyAccessExpression(node)) {
        chain.unshift(node.name.text);
        node = node.expression;
      }
      if (!ts.isIdentifier(node)) return null;
      if (bindings.has(node.text)) return [bindings.get(node.text), chain];
      if (namespaces.has(node.text) && chain.length) return [chain[0], chain.slice(1)];
      return null;
    };

    const visit = (node) => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const hit = tagTarget(node.tagName);
        if (hit) {
          const [name, chain] = hit;
          bump(name, "jsx");
          const tag = [name, ...chain].join(".");
          if (chain.length) parts.set(tag, (parts.get(tag) ?? 0) + 1);
          for (const dep of deprecatedByTag.get(tag) ?? []) {
            for (const attr of node.attributes.properties) {
              if (!ts.isJsxAttribute(attr) || attr.name.getText() !== dep.prop) continue;
              if (dep.nested) {
                const expr = attr.initializer && ts.isJsxExpression(attr.initializer) ? attr.initializer.expression : undefined;
                const hasNested = expr && ts.isObjectLiteralExpression(expr) && expr.properties.some((p) => p.name && p.name.getText() === dep.nested);
                if (!hasNested) continue;
              }
              const { line } = sf.getLineAndCharacterOfPosition(attr.getStart());
              deprecatedHits.push({ id: dep.label, line: line + 1 });
            }
          }
        }
      } else if (ts.isIdentifier(node) && !ts.isJsxOpeningElement(node.parent) && !ts.isJsxSelfClosingElement(node.parent) && !ts.isJsxClosingElement(node.parent)) {
        const parent = node.parent;
        const inImport = ts.isImportSpecifier(parent) || ts.isImportClause(parent) || ts.isNamespaceImport(parent) || ts.isBindingElement(parent) || ts.isExportSpecifier(parent);
        const isPropName = ts.isPropertyAccessExpression(parent) && parent.name === node;
        let top = node;
        while (ts.isPropertyAccessExpression(top.parent) && top.parent.expression === top) top = top.parent;
        const inTag = top !== node && (ts.isJsxOpeningElement(top.parent) || ts.isJsxSelfClosingElement(top.parent) || ts.isJsxClosingElement(top.parent));
        if (!inImport && !isPropName && !inTag) {
          if (bindings.has(node.text)) bump(bindings.get(node.text), "refs");
          else if (namespaces.has(node.text) && ts.isPropertyAccessExpression(parent)) bump(parent.name.text, "refs");
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);

    for (const name of counts.keys()) if (!isKnown(name)) unknown.set(name, (unknown.get(name) ?? 0) + 1);

    const patternHits = [];
    for (const p of patternNames) {
      const header = text.includes(`WMDS pattern: ${p.id}`);
      const re = new RegExp(`\\b${p.name}\\b`);
      if (!header && !re.test(text)) continue;
      const defines = new RegExp(`(function|const|class)\\s+${p.name}\\b`).test(text);
      const jsx = (text.match(new RegExp(`<${p.name}[\\s/>]`, "g")) ?? []).length;
      if (header || defines || jsx) patternHits.push({ id: p.id, copy: header || defines, jsx });
    }
    if (patternHits.length) patternFiles.push({ file: rel, patterns: patternHits });

    if (counts.size || isHub) {
      usage.push({
        file: rel,
        hub: isHub ? (hubStar(hubs.get(file)) ? "*" : [...hubs.get(file).map.keys()].sort()) : null,
        via,
        names: Object.fromEntries([...counts.entries()].sort(([a], [b]) => a.localeCompare(b))),
        parts: Object.fromEntries([...parts.entries()].sort(([a], [b]) => a.localeCompare(b))),
        deprecated: deprecatedHits,
      });
    }
  }
  usage.sort((a, b) => a.file.localeCompare(b.file));
  return {
    filesScanned: parsed.size,
    usage,
    subpathImports: [...subpathImports].sort(),
    unknownNames: Object.fromEntries([...unknown.entries()].sort(([a], [b]) => a.localeCompare(b))),
    patternFiles: patternFiles.sort((a, b) => a.file.localeCompare(b.file)),
  };
}
