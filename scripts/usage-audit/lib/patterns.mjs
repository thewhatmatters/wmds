/** The wmds-patterns catalogue: one pattern per `patterns/<type>/<variant>/` with its `<Name>.tsx`. */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

export function readPatterns(repo) {
  const dir = path.join(repo, "patterns");
  if (!existsSync(dir)) return [];
  const out = [];
  for (const type of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const variant of readdirSync(path.join(dir, type.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
      const folder = path.join(dir, type.name, variant.name);
      const main = readdirSync(folder).filter((f) => f.endsWith(".tsx") && f !== "example.tsx").sort()[0];
      if (!main) continue;
      const readmePath = path.join(folder, "README.md");
      const readme = existsSync(readmePath) ? readFileSync(readmePath, "utf8") : "";
      out.push({
        id: `${type.name}/${variant.name}`,
        name: main.replace(/\.tsx$/, ""),
        file: path.relative(repo, path.join(folder, main)).split(path.sep).join("/"),
        title: readme.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? `${type.name} / ${variant.name}`,
        status: readme.match(/^status:\s*(\S+)/m)?.[1] ?? "unknown",
      });
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}
