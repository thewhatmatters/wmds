/**
 * What WMDS ships, read from its own source: every export of src/index.ts (through the TypeScript
 * checker), grouped by component folder, with compound parts (`Card.Header`), props, string-literal
 * prop values, `@deprecated` tags, and which other components each one composes.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const componentPath = /src\/components\/(atoms|molecules|organisms)\/([A-Za-z0-9]+)\//;

/** Props every component takes; they say nothing about what a component is for. */
const genericProps = new Set(["className", "children", "id", "style", "ref", "key", "render", "as", "title"]);

function isDeprecated(symbol, checker) {
  if (!symbol) return false;
  if (symbol.getJsDocTags(checker).some((tag) => tag.name === "deprecated")) return true;
  return (symbol.declarations ?? []).some((decl) => ts.getJSDocTags(decl).some((tag) => tag.tagName.text === "deprecated"));
}

function deprecationNote(symbol, checker) {
  const tag = symbol.getJsDocTags(checker).find((t) => t.name === "deprecated");
  const text = tag?.text?.map((p) => p.text).join("") ?? "";
  return text.replace(/\s+/g, " ").trim();
}

function inWmdsSource(symbol, srcDir) {
  return (symbol.declarations ?? []).some((decl) => decl.getSourceFile().fileName.startsWith(srcDir));
}

function literalValues(type) {
  const parts = type.isUnion() ? type.types : [type];
  const values = parts.filter((t) => t.isStringLiteral()).map((t) => t.value);
  return values.length >= 2 && values.length >= parts.filter((t) => !(t.flags & ts.TypeFlags.Undefined)).length - 1
    ? [...new Set(values)].sort()
    : [];
}

/** Props declared in WMDS source (not inherited HTML attributes), with literal values and deprecations. */
function propsOf(type, checker, srcDir, location) {
  const out = new Map();
  const signatures = type.getCallSignatures();
  if (!signatures.length) return out;
  const param = signatures[0].getParameters()[0];
  if (!param) return out;
  const propsType = checker.getTypeOfSymbolAtLocation(param, location);
  const constituents = propsType.isUnion() ? propsType.types : [propsType];
  for (const part of constituents) {
    for (const prop of checker.getPropertiesOfType(part)) {
      if (!inWmdsSource(prop, srcDir)) continue;
      const name = prop.getName();
      const propType = checker.getTypeOfSymbolAtLocation(prop, location);
      const entry = out.get(name) ?? { name, values: [], deprecated: false, deprecatedNote: "", nested: [] };
      entry.values = [...new Set([...entry.values, ...literalValues(propType)])].sort();
      if (isDeprecated(prop, checker)) {
        entry.deprecated = true;
        entry.deprecatedNote = deprecationNote(prop, checker);
      }
      // One level down: `labels={{ close }}`.
      const nonNullable = checker.getNonNullableType(propType);
      if (nonNullable.flags & ts.TypeFlags.Object && !nonNullable.getCallSignatures().length) {
        for (const inner of checker.getPropertiesOfType(nonNullable)) {
          if (inWmdsSource(inner, srcDir) && isDeprecated(inner, checker)) {
            entry.nested.push({ name: inner.getName(), note: deprecationNote(inner, checker) });
          }
        }
      }
      out.set(name, entry);
    }
  }
  return out;
}

/** `Object.assign(Root, { Header, Body })` or `{ Menu, Item }` → part names, nested ones dotted. */
function partsOfInitializer(node) {
  const parts = [];
  const visitObject = (obj, prefix) => {
    for (const prop of obj.properties) {
      const name = prop.name && ts.isIdentifier(prop.name) ? prop.name.text : undefined;
      if (!name) continue;
      parts.push(prefix + name);
      const init = ts.isPropertyAssignment(prop) ? prop.initializer : undefined;
      const nested = init && assignedObject(init);
      if (nested) visitObject(nested, `${prefix}${name}.`);
    }
  };
  const assignedObject = (expr) => {
    if (ts.isObjectLiteralExpression(expr)) return expr;
    if (
      ts.isCallExpression(expr) &&
      ts.isPropertyAccessExpression(expr.expression) &&
      expr.expression.getText() === "Object.assign"
    ) {
      const last = expr.arguments[expr.arguments.length - 1];
      return last && ts.isObjectLiteralExpression(last) ? last : undefined;
    }
    let inner = expr;
    while (ts.isAsExpression(inner) || ts.isSatisfiesExpression?.(inner) || ts.isParenthesizedExpression(inner)) inner = inner.expression;
    return inner !== expr ? assignedObject(inner) : undefined;
  };
  const obj = assignedObject(node);
  if (obj) visitObject(obj, "");
  return parts;
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** Component names in src/package.manifest.ts, by tier (read as text; the file is plain arrays). */
function readManifest(wmdsRoot) {
  const text = readFileSync(path.join(wmdsRoot, "src/package.manifest.ts"), "utf8");
  const tier = (name) => {
    const match = text.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\] as const;`));
    return match ? [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]) : [];
  };
  return { atom: tier("atoms"), molecule: tier("molecules"), organism: tier("organisms"), planned: tier("planned") };
}

export function readInventory(wmdsRoot) {
  const srcDir = path.join(wmdsRoot, "src") + path.sep;
  const indexFile = path.join(wmdsRoot, "src/index.ts");
  const pkg = readJson(path.join(wmdsRoot, "package.json"));
  const exportsDoc = readJson(path.join(wmdsRoot, "docs/exports.json"));
  const manifest = readManifest(wmdsRoot);
  const catalog = new Map(exportsDoc.components.map((c) => [c.name, c]));

  const configPath = path.join(wmdsRoot, "tsconfig.app.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, wmdsRoot);
  const program = ts.createProgram([indexFile], { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();
  const indexSource = program.getSourceFile(indexFile);
  const moduleSymbol = checker.getSymbolAtLocation(indexSource);

  const components = new Map();
  for (const tier of ["atom", "molecule", "organism"]) {
    for (const name of manifest[tier]) {
      const entry = catalog.get(name);
      components.set(name, {
        name,
        tier,
        category: entry?.category ?? null,
        summary: entry?.summary ?? "",
        storybookTitle: entry?.storybook?.title ?? null,
        exports: [],
        parts: [],
        props: [],
        composes: [],
        deprecatedProps: [],
      });
    }
  }
  const utilities = [];
  const exportIndex = {}; // export name → { component | utility, kind, deprecated }

  for (const exp of checker.getExportsOfModule(moduleSymbol)) {
    const name = exp.getName();
    const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp;
    const decl = target.declarations?.[0];
    if (!decl) continue;
    const file = decl.getSourceFile().fileName;
    const isValue = Boolean(target.flags & ts.SymbolFlags.Value);
    const deprecated = isDeprecated(target, checker);
    const match = file.match(componentPath);
    const componentName = match && components.has(match[2]) ? match[2] : null;
    const kind = !isValue ? "type" : /^[A-Z]/.test(name) ? "component" : "helper";
    const record = { name, kind, deprecated, deprecatedNote: deprecated ? deprecationNote(target, checker) : "" };
    if (componentName) {
      components.get(componentName).exports.push(record);
      exportIndex[name] = { component: componentName, kind, deprecated };
    } else {
      utilities.push({ ...record, module: path.relative(wmdsRoot, file).replace(/\\/g, "/") });
      exportIndex[name] = { utility: name, kind, deprecated };
    }
    if (!componentName || kind !== "component") continue;
    const component = components.get(componentName);
    if (ts.isVariableDeclaration(decl) && decl.initializer) {
      for (const part of partsOfInitializer(decl.initializer)) component.parts.push(`${name}.${part}`);
    }
    const type = checker.getTypeOfSymbolAtLocation(target, decl);
    const props = propsOf(type, checker, srcDir, decl);
    // Only the export named after the folder defines the component's props (AlertDialog is its own export).
    if (name === componentName) component.props = [...props.values()].sort((a, b) => a.name.localeCompare(b.name));
    for (const prop of props.values()) {
      if (prop.deprecated) component.deprecatedProps.push({ on: name, prop: prop.name, note: prop.deprecatedNote });
      for (const nested of prop.nested) component.deprecatedProps.push({ on: name, prop: `${prop.name}.${nested.name}`, note: nested.note });
    }
    // Props of compound parts, for deprecated props used on a part.
    for (const part of component.parts.filter((p) => p.startsWith(`${name}.`))) {
      let partType = type;
      for (const seg of part.split(".").slice(1)) {
        const sym = partType.getProperty(seg);
        if (!sym) { partType = undefined; break; }
        partType = checker.getTypeOfSymbolAtLocation(sym, decl);
      }
      if (!partType) continue;
      for (const prop of propsOf(partType, checker, srcDir, decl).values()) {
        if (prop.deprecated) component.deprecatedProps.push({ on: part, prop: prop.name, note: prop.deprecatedNote });
        for (const nested of prop.nested) component.deprecatedProps.push({ on: part, prop: `${prop.name}.${nested.name}`, note: nested.note });
      }
    }
  }

  // Which components each component's source imports (composition, not duplication).
  for (const sf of program.getSourceFiles()) {
    const match = sf.fileName.match(componentPath);
    if (!match || !components.has(match[2]) || /\.(stories|test)\.tsx?$/.test(sf.fileName)) continue;
    const owner = components.get(match[2]);
    for (const stmt of sf.statements) {
      if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue;
      const resolved = path.resolve(path.dirname(sf.fileName), stmt.moduleSpecifier.text) + "/";
      const dep = resolved.match(componentPath);
      if (dep && dep[2] !== owner.name && components.has(dep[2]) && !owner.composes.includes(dep[2])) owner.composes.push(dep[2]);
    }
  }

  const addedIn = readAddedIn(wmdsRoot, [...components.keys()]);
  const usedBy = new Map();
  for (const c of components.values()) for (const dep of c.composes) usedBy.set(dep, [...(usedBy.get(dep) ?? []), c.name]);
  const list = [...components.values()].map((c) => ({
    ...c,
    addedIn: addedIn.get(c.name) ?? null,
    composedBy: (usedBy.get(c.name) ?? []).sort(),
    exports: c.exports.sort((a, b) => a.name.localeCompare(b.name)),
    parts: [...new Set(c.parts)].sort(),
    composes: c.composes.sort(),
    deprecatedProps: dedupeBy(c.deprecatedProps, (d) => `${d.on}|${d.prop}`).sort((a, b) =>
      `${a.on}.${a.prop}`.localeCompare(`${b.on}.${b.prop}`),
    ),
  }));
  list.sort((a, b) => a.name.localeCompare(b.name));
  utilities.sort((a, b) => a.name.localeCompare(b.name));

  return {
    packageName: pkg.name,
    version: pkg.version,
    components: list,
    utilities,
    planned: manifest.planned,
    exportIndex,
  };
}

/** The oldest CHANGELOG version whose entry says `**Name** (new)`; null when it predates the changelog. */
function readAddedIn(wmdsRoot, names) {
  const text = readFileSync(path.join(wmdsRoot, "CHANGELOG.md"), "utf8");
  const sections = text.split(/^## /m).slice(1).map((s) => ({ version: s.split("\n")[0].trim(), body: s }));
  const out = new Map();
  for (const name of names) {
    const re = new RegExp(`\\*\\*${name}\\*\\* \\(new\\)`);
    for (const section of sections) if (re.test(section.body)) out.set(name, section.version);
  }
  return out;
}

function dedupeBy(items, key) {
  const seen = new Map();
  for (const item of items) if (!seen.has(key(item))) seen.set(key(item), item);
  return [...seen.values()];
}

export { genericProps };
