/**
 * shadcn/ui's component list (ui.shadcn.com/docs/components) and, per component, its part names
 * and cva variant names from the public registry item. Fetched at run time; the checked-in
 * snapshot is the fallback when the network is off or the page changes shape.
 */
import ts from "typescript";

const docsUrl = "https://ui.shadcn.com/docs/components";
const registryUrls = (slug) => [
  `https://ui.shadcn.com/r/styles/base-nova/${slug}.json`,
  `https://ui.shadcn.com/r/styles/new-york-v4/${slug}.json`,
];

async function get(url, as = "text") {
  const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "wmds-usage-audit" } });
  if (!res.ok) return null;
  return as === "json" ? res.json() : res.text();
}

/** `/docs/components/base/alert-dialog">Alert Dialog<` → [{ slug, label }]. */
export function parseComponentList(html) {
  const seen = new Map();
  for (const m of html.matchAll(/href="\/docs\/components\/(?:base\/|radix\/)?([a-z0-9-]+)"[^>]*>([^<]{1,60})</g)) {
    const [, slug, label] = m;
    if (!seen.has(slug)) seen.set(slug, label.trim());
  }
  return [...seen.entries()].map(([slug, label]) => ({ slug, label })).sort((a, b) => a.slug.localeCompare(b.slug));
}

/** Exported names and `cva(…, { variants: { key: { value } } })` keys from a registry source file. */
export function parseRegistrySource(source) {
  const sf = ts.createSourceFile("c.tsx", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const exportsList = new Set();
  const variants = {};
  const visit = (node) => {
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const el of node.exportClause.elements) exportsList.add(el.name.text);
    }
    if ((ts.isFunctionDeclaration(node) || ts.isVariableStatement(node)) && node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.isFunctionDeclaration(node) && node.name) exportsList.add(node.name.text);
      if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) if (ts.isIdentifier(d.name)) exportsList.add(d.name.text);
    }
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "cva") {
      const options = node.arguments[1];
      const variantsProp = options && ts.isObjectLiteralExpression(options)
        ? options.properties.find((p) => p.name?.getText() === "variants")
        : undefined;
      if (variantsProp && ts.isPropertyAssignment(variantsProp) && ts.isObjectLiteralExpression(variantsProp.initializer)) {
        for (const key of variantsProp.initializer.properties) {
          if (!ts.isPropertyAssignment(key) || !ts.isObjectLiteralExpression(key.initializer)) continue;
          const name = key.name.getText().replace(/^["']|["']$/g, "");
          const values = key.initializer.properties.map((v) => v.name?.getText().replace(/^["']|["']$/g, "")).filter(Boolean);
          variants[name] = [...new Set([...(variants[name] ?? []), ...values])].sort();
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  const parts = [...exportsList].filter((n) => /^[A-Z]/.test(n) && !/Variants$/.test(n)).sort();
  return { parts, variants: Object.fromEntries(Object.entries(variants).sort(([a], [b]) => a.localeCompare(b))) };
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (i < items.length) {
      const index = i++;
      out[index] = await fn(items[index]);
    }
  }));
  return out;
}

/** Live fetch. Returns null when the list can't be read (offline, or the page changed shape). */
export async function fetchShadcn(today) {
  let html;
  try {
    html = await get(docsUrl);
  } catch {
    return null;
  }
  if (!html) return null;
  const list = parseComponentList(html);
  if (list.length < 20) return null;
  const components = await mapLimit(list, 8, async ({ slug, label }) => {
    for (const url of registryUrls(slug)) {
      try {
        const item = await get(url, "json");
        const source = item?.files?.find((f) => /\/ui\//.test(f.path))?.content;
        if (source) return { slug, label, registry: url.replace(/^https:\/\/ui\.shadcn\.com/, ""), ...parseRegistrySource(source) };
      } catch {
        // next url
      }
    }
    return { slug, label, registry: null, parts: [], variants: {} };
  });
  return { fetchedAt: today, source: docsUrl, components };
}
