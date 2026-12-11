#!/usr/bin/env node
/**
 * wmds-check — a consumer audit for apps built on @thewhatmatters/wmds. Run it in the app's CI:
 *
 *   npx wmds-check                 # scans ./src, ./app, ./components, ./pages (whichever exist)
 *   npx wmds-check app components  # or name the folders
 *   npx wmds-check --json          # machine-readable output
 *   npx wmds-check --max-warnings 0
 *
 * Rules (errors fail the run; warnings fail it only past --max-warnings):
 *   raw-control       error  <button>, <input>, <select>, <textarea> where a WMDS component exists
 *   important-override error `!` utilities in className on a component imported from @thewhatmatters/wmds
 *   raw-color         error  hex / rgb / hsl colors in className or style
 *   raw-type          warn   text-xs…text-9xl or text-[…] sizes — use type-* utilities
 *   raw-motion        warn   duration-[…] / ease-[…] / delay-[…] utilities, or numeric Motion durations
 *   pattern-drift     warn   a pasted pattern's markup or classes differ from docs/patterns/<id>.tsx in the
 *                             installed package (its elements, className / style values, *Classes constants);
 *                             content, data, handlers, and exports may change
 *   pattern-stale     warn   a pasted pattern's header names an older package version
 *   pattern-removed   error  a pasted pattern's id no longer ships
 *   status-without-message error  a WMDS field with status="error" or "warning" and no message
 *                             (Errors and validation V10; a status-only success tick is fine; a Badge
 *                             or Button status says it in its own label, so those are skipped)
 *   missing-label     error  a WMDS Input, TextArea, Select or Search with no label, aria-label or
 *                             aria-labelledby (Labels and placeholders F7; a spread {...props} is trusted)
 *   badge-on-autofill error  an Input with endBadge on an autofill field (autoComplete name, email, tel,
 *                             password, address, organization…; Required and optional Q8): autofill paints
 *                             over the badge, so say "(optional)" in the label
 *   brand-contrast    error  a brand-kit pair in the app's CSS under WCAG AA 4.5:1: --color-on-X (and
 *                             --color-on-X-muted) on --color-X, for primary, brand-surface, brand-surface-primary and field,
 *                             when both are hex values in the same rule
 *                             Also the page colour: --color-on-paper and --color-on-paper-muted (or the steps
 *                             WMDS derives when they're unset) on --color-paper, and the ink on a white card
 *   styles-with-tailwind error  the prebuilt @thewhatmatters/wmds/styles.css imported in an app that also runs
 *                             its own Tailwind (`@import "tailwindcss"`): two utilities layers, and the later
 *                             sheet's base classes beat the earlier one's responsive ones (`hidden` over
 *                             `md:flex`). Import theme.css from the Tailwind entry instead
 *
 * Silence one line with a trailing or preceding comment: `wmds-check-ignore raw-control <reason>`.
 * The checks are line-based heuristics, not a parser: they favor few false negatives, and every
 * finding names the line so a reviewer can judge it.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const args = process.argv.slice(2);
const json = args.includes("--json");
const maxWarningsIndex = args.indexOf("--max-warnings");
const maxWarnings = maxWarningsIndex === -1 ? Infinity : Number(args[maxWarningsIndex + 1]);
const roots = args.filter((arg, index) => !arg.startsWith("--") && (maxWarningsIndex === -1 || index !== maxWarningsIndex + 1));
const cwd = process.cwd();
const scanRoots = (roots.length ? roots : ["src", "app", "components", "pages"]).filter((dir) =>
  existsSync(path.resolve(cwd, dir)),
);

const require = createRequire(path.join(cwd, "package.json"));
let packageRoot = null;
let packageVersion = null;
try {
  const manifest = require.resolve("@thewhatmatters/wmds/package.json");
  packageRoot = path.dirname(manifest);
  packageVersion = JSON.parse(readFileSync(manifest, "utf8")).version;
} catch {
  // Not installed: the pattern rules are skipped.
}

// Required and optional Q8: autocomplete tokens browsers fill (same list as autofillFields.ts).
const autofillTokens = [
  "name", "honorific-prefix", "given-name", "additional-name", "family-name", "honorific-suffix", "nickname",
  "email", "username", "new-password", "current-password", "one-time-code", "organization", "organization-title",
  "street-address", "address-line1", "address-line2", "address-line3", "address-level1", "address-level2",
  "address-level3", "address-level4", "country", "country-name", "postal-code",
  "tel", "tel-country-code", "tel-national", "tel-area-code", "tel-local", "tel-extension",
];

const skipDirs = new Set(["node_modules", ".next", "dist", "build", "out", ".git", "coverage", "storybook-static"]);
const files = [];
const cssFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) {
      if (!skipDirs.has(name)) walk(file);
    } else if (/\.(tsx|jsx|ts|js|mdx)$/.test(name) && !/\.(test|spec|stories)\./.test(name)) {
      files.push(file);
    } else if (/\.css$/.test(name)) {
      cssFiles.push(file);
    }
  }
};
for (const root of scanRoots) walk(path.resolve(cwd, root));

const findings = [];
const report = (file, line, rule, severity, message) =>
  findings.push({ file: path.relative(cwd, file), line, rule, severity, message });

const ignored = (lines, index, rule) => {
  const here = lines[index] ?? "";
  const above = lines[index - 1] ?? "";
  return [here, above].some((text) => text.includes("wmds-check-ignore") && (text.includes(rule) || !/wmds-check-ignore\s+[a-z-]+/.test(text)));
};

const rawControls = [
  ["button", "Button / IconButton"],
  ["input", "Input / Checkbox / Radio / Switch"],
  ["select", "Select"],
  ["textarea", "TextArea / PromptBar"],
];

// Hex colors, not character references such as &#039; or &#x27;.
const colorValue = /(?<![&\w])#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(/;
const colorMatch = /(?<![&\w])#[0-9a-fA-F]{3,8}|rgba?\(.*?\)|hsla?\(.*?\)|oklch\(.*?\)/;

/** The index past the end of the string literal that opens at `start` (quote or backtick). */
const skipString = (code, start) => {
  const quote = code[start];
  for (let index = start + 1; index < code.length; index++) {
    const char = code[index];
    if (char === "\\") {
      index++;
    } else if (quote === "`" && char === "$" && code[index + 1] === "{") {
      index = skipBalanced(code, index + 1) - 1;
    } else if (char === quote) {
      return index + 1;
    }
  }
  return code.length;
};

/** The index past the bracket that closes the one at `start`, skipping strings. */
const skipBalanced = (code, start) => {
  let depth = 0;
  for (let index = start; index < code.length; index++) {
    const char = code[index];
    if (char === '"' || char === "'" || char === "`") {
      index = skipString(code, index) - 1;
    } else if ("{([".includes(char)) {
      depth++;
    } else if ("})]".includes(char)) {
      depth--;
      if (depth === 0) return index + 1;
    }
  }
  return code.length;
};

/** One attribute value from `start`: a quoted string or a {…} expression. */
const readValue = (code, start) => {
  const char = code[start];
  if (char === '"' || char === "'") return code.slice(start, skipString(code, start));
  if (char === "{") return code.slice(start, skipBalanced(code, start));
  return "";
};

/** A declaration's value from `start` to the semicolon that ends it. */
const readDeclaration = (code, start) => {
  let depth = 0;
  for (let index = start; index < code.length; index++) {
    const char = code[index];
    if (char === '"' || char === "'" || char === "`") index = skipString(code, index) - 1;
    else if ("{([".includes(char)) depth++;
    else if ("})]".includes(char)) depth--;
    else if (char === ";" && depth === 0) return code.slice(start, index);
  }
  return code.slice(start);
};

const squash = (text) => text.replace(/\s+/g, " ").trim();

/**
 * What a pasted pattern must keep: its JSX elements in order, every className and style value, and
 * every *Classes constant. Text, data, handler bodies, and names an app exports are content — they
 * can change without drift.
 */
const patternStructure = (source) => {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
  const parts = [];
  const tokens = /(?<![\w.$)\]])<([A-Za-z][\w.]*)|\b(className|style)=|\bconst\s+(\w*Classes)\b[^=]*=\s*/g;
  for (const match of code.matchAll(tokens)) {
    const end = match.index + match[0].length;
    if (match[1]) parts.push(`<${match[1]}>`);
    else if (match[2]) parts.push(`${match[2]}=${squash(readValue(code, end))}`);
    else parts.push(`${match[3]} = ${squash(readDeclaration(code, end))}`);
  }
  return parts;
};

/** The first place two structures part, for the finding's message — clipped around where they differ. */
const firstDifference = (shipped, pasted) => {
  const length = Math.max(shipped.length, pasted.length);
  for (let index = 0; index < length; index++) {
    const want = shipped[index];
    const have = pasted[index];
    if (want === have) continue;
    let common = 0;
    while (want != null && have != null && common < want.length && want[common] === have[common]) common++;
    const from = Math.max(0, common - 24);
    const clip = (text) =>
      text == null ? "nothing" : `${from > 0 ? "…" : ""}${text.slice(from, from + 64)}${text.length > from + 64 ? "…" : ""}`;
    return `${clip(have)} where the pattern has ${clip(want)}`;
  }
  return "";
};

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const lines = source.split("\n");

  // WMDS components imported in this file.
  const wmdsNames = new Set();
  for (const match of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']@thewhatmatters\/wmds["']/g)) {
    for (const part of match[1].split(",")) {
      const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop();
      if (name && /^[A-Z]/.test(name)) wmdsNames.add(name);
    }
  }

  lines.forEach((line, index) => {
    const n = index + 1;
    for (const [tag, use] of rawControls) {
      const element = new RegExp(`<${tag}(\\s|>|/)`);
      if (element.test(line) && !(tag === "input" && /type=["']hidden["']/.test(line)) && !ignored(lines, index, "raw-control")) {
        report(file, n, "raw-control", "error", `raw <${tag}> — use WMDS ${use}`);
      }
    }

    const tagMatch = line.match(/<([A-Z][\w.]*)\b/);
    const component = tagMatch?.[1].split(".")[0];
    if (component && wmdsNames.has(component)) {
      // className on this line or the next few lines of the same element.
      const element = lines.slice(index, index + 8).join("\n").split(/\/?>/)[0];
      const classes = element.match(/className=(?:"([^"]*)"|\{`([^`]*)`\}|\{"([^"]*)"\})/);
      const value = classes?.[1] ?? classes?.[2] ?? classes?.[3] ?? "";
      const important = value.split(/\s+/).filter((token) => /(^|:)!/.test(token));
      if (important.length && !ignored(lines, index, "important-override")) {
        report(file, n, "important-override", "error", `${important.join(" ")} on <${tagMatch[1]}> — className is layout only; ask WMDS for the variant`);
      }
    }

    if (/(className|class|style)=/.test(line) || /(color|background|border|fill|stroke)\s*:/.test(line)) {
      if (colorValue.test(line) && !/var\(--/.test(line.match(colorMatch)?.[0] ?? "") && !ignored(lines, index, "raw-color")) {
        report(file, n, "raw-color", "error", "raw color value — use a semantic color utility or token");
      }
    }
    if (/className=/.test(line) || /\bcn\(|clsx\(/.test(line)) {
      const sizes = line.match(/(^|[\s"'`:])text-(xs|sm|base|lg|[2-9]?xl|\[\d[^\]]*\])(?=[\s"'`]|$)/g);
      if (sizes && !ignored(lines, index, "raw-type")) {
        report(file, n, "raw-type", "warn", `${sizes.map((s) => s.trim()).join(" ")} — use type-* utilities`);
      }
      const motion = line.match(/\b(duration|ease|delay)-\[[^\]]+\]/g);
      if (motion && !ignored(lines, index, "raw-motion")) {
        report(file, n, "raw-motion", "warn", `${motion.join(" ")} — use duration-fast|medium|slow and ease-standard`);
      }
    }
    if (/transition=\{\{[^}]*\bduration:\s*\d/.test(line) && !/duration:\s*0\b/.test(line) && !ignored(lines, index, "raw-motion")) {
      report(file, n, "raw-motion", "warn", "numeric Motion duration — use motionTransitionProp()");
    }
  });

  // Reads a JSX element whole from its "<" (it may span lines), counting braces so `=>` and `{…}`
  // values don't end it early.
  const elementFrom = (start) => {
    let depth = 0;
    let end = start + 1;
    for (; end < source.length; end++) {
      const char = source[end];
      if (char === "{") depth++;
      else if (char === "}") depth--;
      else if (char === ">" && depth === 0 && source[end - 1] !== "=") break;
    }
    return source.slice(start, end + 1);
  };

  // F7: every field has a name. A hidden one (aria-label) is the app's call; none at all fails.
  if (/from\s+["']@thewhatmatters\/wmds["']/.test(source)) {
    for (const match of source.matchAll(/<(Input|TextArea|Select|Search)(?=[\s/>])/g)) {
      const element = elementFrom(match.index);
      if (/\b(label|aria-label|aria-labelledby)=|\{\s*\.\.\./.test(element)) continue;
      const line = source.slice(0, match.index).split("\n").length;
      if (ignored(lines, line - 1, "missing-label")) continue;
      report(file, line, "missing-label", "error", `<${match[1]}> has no label — add label (or aria-label when it sits alone with its button)`);
    }
  }

  // Q8: no badge inside an autofill field. Keep this list in step with src/components/atoms/Input/autofillFields.ts.
  for (const match of source.matchAll(/<Input(?=[\s/>])/g)) {
    const element = elementFrom(match.index);
    if (!/\bendBadge=/.test(element)) continue;
    const autoComplete = element.match(/\bautoComplete=(?:"([^"]*)"|\{\s*["']([^"']*)["']\s*\})/);
    const value = autoComplete?.[1] ?? autoComplete?.[2];
    if (value == null || !value.toLowerCase().split(/\s+/).some((token) => autofillTokens.includes(token))) continue;
    const line = source.slice(0, match.index).split("\n").length;
    if (ignored(lines, line - 1, "badge-on-autofill")) continue;
    report(file, line, "badge-on-autofill", "error", `endBadge on autoComplete="${value}" — autofill covers it; put "(optional)" in the label`);
  }

  // V10: an error or warning status always says what's wrong. A status pill (Badge) and a Button's
  // send state carry their own words, so only fields are held to a message.
  for (const match of source.matchAll(/\bstatus=(?:"(error|warning)"|\{\s*["'](error|warning)["']\s*\})/g)) {
    const element = elementFrom(source.lastIndexOf("<", match.index));
    if (!/^<[A-Z]/.test(element) || /^<(Badge|Button)(?=[\s/>])/.test(element) || /\bmessage=/.test(element)) continue;
    const line = source.slice(0, match.index).split("\n").length;
    if (ignored(lines, line - 1, "status-without-message")) continue;
    report(file, line, "status-without-message", "error", `status="${match[1] ?? match[2]}" with no message — say what's wrong and how to fix it`);
  }

  // Pasted patterns.
  // The header is the file's first comment line. A "use client" / "use server" directive or blank
  // lines may come before it.
  const headerIndex = lines.findIndex((line) => line.trim() !== "" && !/^\s*["']use (client|server)["'];?\s*$/.test(line));
  const headerLine = headerIndex === -1 ? 0 : headerIndex;
  const header = lines[headerLine]?.match(/^\/\/ @thewhatmatters\/wmds@([\w.-]+) · (.+)$/);
  const id = source.match(/\?path=\/story\/([\w-]+)/)?.[1];
  if (header && id && packageRoot) {
    const shipped = path.join(packageRoot, "docs", "patterns", `${id}.tsx`);
    if (!existsSync(shipped)) {
      report(file, headerLine + 1, "pattern-removed", "error", `pattern ${id} no longer ships in ${packageVersion} — see CHANGELOG.md`);
    } else {
      if (header[1] !== packageVersion) {
        report(file, headerLine + 1, "pattern-stale", "warn", `pasted from ${header[1]}, installed ${packageVersion} — re-copy if CHANGELOG names it`);
      }
      const shippedStructure = patternStructure(readFileSync(shipped, "utf8"));
      const pastedStructure = patternStructure(source);
      if (shippedStructure.join("\n") !== pastedStructure.join("\n")) {
        report(
          file,
          headerLine + 1,
          "pattern-drift",
          "warn",
          `markup or classes differ from docs/patterns/${id}.tsx (${firstDifference(shippedStructure, pastedStructure)}) — allowed edits are content, data, handlers, exports`,
        );
      }
    }
  }
}

// Brand-kit contrast. Innermost rule blocks only, so a pair inside @media is read as its own rule.
const brandPairs = ["primary", "brand-surface", "brand-surface-primary", "field"];
const channel = (value) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  let digits = hex.slice(1);
  if (digits.length === 3 || digits.length === 4) digits = [...digits].map((d) => d + d).join("");
  if (digits.length === 8 && digits.slice(6) !== "ff") return null; // translucent: depends on what's behind
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const contrast = (a, b) => {
  const [la, lb] = [luminance(a), luminance(b)];
  if (la === null || lb === null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
};
// color-mix(in srgb, a weight, b) for opaque hex colours; null when either is translucent.
const mix = (a, weight, b) => {
  if (luminance(a) === null || luminance(b) === null) return null;
  const rgb = (hex) => {
    let digits = hex.slice(1, 7);
    if (hex.length <= 5) digits = [...hex.slice(1, 4)].map((d) => d + d).join("");
    return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16));
  };
  const [ca, cb] = [rgb(a), rgb(b)];
  return `#${ca.map((value, i) => Math.round(value * weight + cb[i] * (1 - weight)).toString(16).padStart(2, "0")).join("")}`;
};
for (const file of cssFiles) {
  const source = readFileSync(file, "utf8");
  const lines = source.split("\n");
  for (const block of source.matchAll(/\{([^{}]*)\}/g)) {
    const values = new Map();
    for (const declaration of block[1].matchAll(/(--color-[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b/g)) {
      const index = block.index + 1 + declaration.index;
      values.set(declaration[1], { hex: declaration[2].toLowerCase(), line: source.slice(0, index).split("\n").length });
    }
    for (const name of brandPairs) {
      const background = values.get(`--color-${name}`);
      if (!background) continue;
      for (const ink of [`--color-on-${name}`, `--color-on-${name}-muted`]) {
        const on = values.get(ink);
        const ratio = on && contrast(on.hex, background.hex);
        if (ratio && ratio < 4.5 && !ignored(lines, on.line - 1, "brand-contrast")) {
          report(file, on.line, "brand-contrast", "error", `${ink} ${on.hex} on --color-${name} ${background.hex} is ${ratio.toFixed(2)}:1 — text needs 4.5:1`);
        }
      }
    }
    // The page colour. Unset steps are the ones colors.css derives, so a paper alone is checked too.
    const paper = values.get("--color-paper");
    const declared = (name) => new RegExp(`${name}\\s*:`).test(block[1]);
    if (paper && luminance(paper.hex) !== null) {
      const on = values.get("--color-on-paper");
      const muted = values.get("--color-on-paper-muted");
      // A var() or a mix can't be resolved here: skip that step rather than guess.
      const ink = on?.hex ?? (declared("--color-on-paper") ? null : "#171717");
      const steps = [];
      if (ink) {
        steps.push({ label: on ? `--color-on-paper ${ink}` : `the WMDS ink ${ink}`, hex: ink, line: on?.line ?? paper.line });
        steps.push({ label: `${on ? "--color-on-paper" : "the WMDS ink"} ${ink} on a white card`, hex: ink, ground: "#ffffff", line: on?.line ?? paper.line });
      }
      if (muted) steps.push({ label: `--color-on-paper-muted ${muted.hex}`, hex: muted.hex, line: muted.line });
      else if (ink && !declared("--color-on-paper-muted")) {
        const derived = mix(ink, 0.72, paper.hex);
        if (derived) steps.push({ label: `muted text ${derived} (72% of the ink; set --color-on-paper-muted)`, hex: derived, line: on?.line ?? paper.line });
      }
      for (const step of steps) {
        const ratio = contrast(step.hex, step.ground ?? paper.hex);
        if (ratio && ratio < 4.5 && !ignored(lines, step.line - 1, "brand-contrast")) {
          const ground = step.ground ? "" : ` on --color-paper ${paper.hex}`;
          report(file, step.line, "brand-contrast", "error", `${step.label}${ground} is ${ratio.toFixed(2)}:1 — text needs 4.5:1`);
        }
      }
    }
  }
}

// Two Tailwind builds on one page: the prebuilt styles.css and the app's own each carry an `@layer utilities`, the
// layers merge, and inside them the later sheet wins at equal specificity, so the app's `hidden` beats WMDS's
// `md:flex` from the earlier one. One build orders every base class before every variant: the app's.
const tailwindEntry = cssFiles.find((file) => /@import\s+["']tailwindcss["']|@tailwind\s+utilities/.test(readFileSync(file, "utf8")));
if (tailwindEntry) {
  for (const file of [...files, ...cssFiles]) {
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((text, index) => {
      if (/["'][^"']*wmds\/styles\.css["']/.test(text) && !ignored(lines, index, "styles-with-tailwind")) {
        report(
          file,
          index + 1,
          "styles-with-tailwind",
          "error",
          `the prebuilt styles.css next to the app's own Tailwind (${path.relative(cwd, tailwindEntry)}) — its responsive classes lose to the app's base ones; drop this import and add @import "@thewhatmatters/wmds/theme.css" after @import "tailwindcss"`,
        );
      }
    });
  }
}

const errors = findings.filter((finding) => finding.severity === "error").length;
const warnings = findings.length - errors;

if (json) {
  console.log(JSON.stringify({ package: packageVersion, scanned: files.length, errors, warnings, findings }, null, 2));
} else {
  for (const finding of findings) {
    console.log(`${finding.file}:${finding.line}  ${finding.severity === "error" ? "error" : "warn "}  ${finding.rule}  ${finding.message}`);
  }
  console.log(
    `wmds-check: ${files.length} files, ${errors} error${errors === 1 ? "" : "s"}, ${warnings} warning${warnings === 1 ? "" : "s"}${packageVersion ? ` (@thewhatmatters/wmds ${packageVersion})` : " (@thewhatmatters/wmds not installed: pattern rules skipped)"}`,
  );
}
process.exit(errors > 0 || warnings > maxWarnings ? 1 : 0);
