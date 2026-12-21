import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, mixSrgb, textContrastMinimum } from "../lib/contrast";

/**
 * Colour fixes found by building every component in light and dark (Wonder import, 2026-10-29).
 * Reads the tokens from the CSS, so a palette change re-checks itself.
 */
const colors = readFileSync(new URL("./colors.css", import.meta.url), "utf8");
const state = readFileSync(new URL("./stateColors.css", import.meta.url), "utf8");
const block = (css: string, selector: string) => css.slice(css.indexOf(selector)).split("}")[0]!;
const token = (scope: string, name: string) =>
  // The value, or the fallback of a brand-kit knob: `var(--color-paper, #f8f8f8)` reads as #f8f8f8.
  block(colors, scope).match(new RegExp(`--color-${name}:\\s*(?:var\\([^#;]*)?(#[0-9a-f]{6})\\b`, "i"))?.[1] ?? "";

const LIGHT = ':root,\n[data-theme="light"] {';
const DARK = '[data-theme="dark"] {';
const SOFT = '[data-theme="soft"] {';
const PAPER = '[data-theme="paper"] {';
const STUDIO = '[data-theme="studio"] {';
const REPORT = '[data-theme="report"] {';
const PITCHKIT = '[data-theme="pitchkit"] {';

describe("colour tokens", () => {
  it("never mixes above 100% (the browser drops the whole declaration)", () => {
    for (const css of [colors, state]) {
      for (const [, percent] of css.matchAll(/(\d+(?:\.\d+)?)%/g)) expect(Number(percent)).toBeLessThanOrEqual(100);
    }
  });

  for (const [name, scope] of [["light", LIGHT], ["dark", DARK], ["studio", STUDIO], ["report", REPORT], ["pitchkit", PITCHKIT]] as const) {
    it(`secondary fill separates from the body and the surface (${name})`, () => {
      const fill = token(scope, "accent-muted");
      expect(fill).not.toBe("");
      expect(contrastRatio(fill, token(scope, "background-body"))).toBeGreaterThanOrEqual(1.1);
      expect(contrastRatio(fill, token(scope, "background-surface"))).toBeGreaterThanOrEqual(1.1);
    });
  }

  for (const [name, scope] of [["light", LIGHT], ["dark", DARK], ["soft", SOFT], ["studio", STUDIO], ["report", REPORT], ["pitchkit", PITCHKIT]] as const) {
    it(`a field's placeholder reads at 4.5:1 on the body, the surface and the muted fill (${name})`, () => {
      const ink = token(scope, "text-placeholder");
      expect(ink).not.toBe("");
      for (const ground of ["background-body", "background-surface", "background-muted"]) {
        expect(contrastRatio(ink, token(scope, ground)), ground).toBeGreaterThanOrEqual(textContrastMinimum);
      }
      // Still a step lighter than supporting copy, so a hint never reads as a typed value.
      expect(contrastRatio(ink, token(scope, "background-surface"))).toBeLessThan(
        contrastRatio(token(scope, "text-secondary"), token(scope, "background-surface")),
      );
    });
  }

  for (const [name, scope] of [["studio", STUDIO], ["report", REPORT], ["pitchkit", PITCHKIT]] as const) {
    it(`kit theme text, actions and the accent read on its page (${name})`, () => {
      for (const ground of ["background-body", "background-surface", "background-muted"]) {
        for (const ink of ["text-primary", "text-secondary"]) {
          expect(contrastRatio(token(scope, ink), token(scope, ground)), `${ink} on ${ground}`).toBeGreaterThanOrEqual(
            textContrastMinimum,
          );
        }
        // The primary is a filled control: its edge must show on every ground (WCAG 1.4.11).
        expect(contrastRatio(token(scope, "primary"), token(scope, ground)), `primary on ${ground}`).toBeGreaterThanOrEqual(3);
        // The accent marks charts and rules.
        expect(contrastRatio(token(scope, "brand"), token(scope, ground)), `brand on ${ground}`).toBeGreaterThanOrEqual(3);
      }
      expect(contrastRatio(token(scope, "on-primary"), token(scope, "primary"))).toBeGreaterThanOrEqual(textContrastMinimum);
      expect(contrastRatio(token(scope, "on-brand"), token(scope, "brand"))).toBeGreaterThanOrEqual(textContrastMinimum);
      expect(token(scope, "chart-categorical-1")).toBe(token(scope, "brand"));
    });
  }

  it("studio takes every dark value it does not set (status, chart, shadows, hovers)", () => {
    expect(colors).toContain('[data-theme="studio"],\n[data-theme="dark"] {');
    expect(state).toContain('[data-theme="studio"],\n[data-theme="dark"] {');
    // Its own block comes after the dark one, so its page wins.
    expect(colors.indexOf(STUDIO)).toBeGreaterThan(colors.indexOf(DARK));
  });

  it("a kit theme on any element re-derives the mixed roles from its own values (light block lists every kit theme)", () => {
    expect(colors).toContain('[data-theme="paper"],\n[data-theme="studio"],\n[data-theme="report"],\n[data-theme="pitchkit"],\n:root,\n[data-theme="light"] {');
    expect(state).toContain('[data-theme="paper"],\n[data-theme="report"],\n[data-theme="pitchkit"],\n:root,\n[data-theme="light"] {');
    // The field, the brand tint and the skeleton are mixes in the light block, so they follow a wrapper's theme.
    expect(block(colors, LIGHT)).toContain("--color-field: var(--color-primary);");
    // Each kit block comes after the light and dark blocks, so its own values win.
    for (const kit of [SOFT, PAPER, STUDIO, REPORT, PITCHKIT]) expect(colors.indexOf(kit)).toBeGreaterThan(colors.indexOf(DARK));
  });

  it("paper shares soft's page, and its dark card (inverse tone) is the warm ink at AA; soft keeps the navy", () => {
    expect(colors).toContain('[data-theme="paper"],\n[data-theme="soft"] {');
    expect(block(colors, SOFT)).not.toMatch(/--color-brand-surface|--font-display/);
    expect(block(colors, PAPER)).toContain("--font-display: var(--font-serif);");
    const surface = token(PAPER, "brand-surface");
    expect(surface).toBe("#2a241c");
    expect(contrastRatio(token(PAPER, "on-brand-surface"), surface)).toBeGreaterThanOrEqual(7);
  });

  it("pitchkit is the light page with its own palette: muted at AA, slate marks on the fill track, success at AA, serif display, a hairline card", () => {
    const surface = token(PITCHKIT, "background-surface");
    const body = token(PITCHKIT, "background-body");
    const fill = token(PITCHKIT, "accent-muted");
    const primary = token(PITCHKIT, "primary");
    // The spec's values, the WMDS light ones.
    expect([body, surface, token(PITCHKIT, "text-primary"), token(PITCHKIT, "text-secondary"), fill, primary]).toEqual([
      "#f8f8f8",
      "#ffffff",
      "#171717",
      "#6a6a6a",
      "#ebebeb",
      "#39485c",
    ]);
    expect(token(PITCHKIT, "on-primary")).toBe("#fafafa");
    expect(token(LIGHT, "success")).toBe("#007004");
    // A bar in the primary on its fill track (WCAG 1.4.11), and the follower gain in success on a card.
    expect(contrastRatio(primary, fill)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(token(LIGHT, "success"), surface)).toBeGreaterThanOrEqual(textContrastMinimum);
    // Muted copy reads at AA on every ground it sits on, the fill (chips, tracks) included.
    for (const ground of [surface, body, fill]) {
      expect(contrastRatio(token(PITCHKIT, "text-secondary"), ground)).toBeGreaterThanOrEqual(textContrastMinimum);
    }
    // The second half of the kit sentence reads lighter than the first.
    expect(contrastRatio(token(PITCHKIT, "text-secondary"), surface)).toBeLessThan(contrastRatio(token(PITCHKIT, "text-primary"), surface));
    const pitchkit = block(colors, PITCHKIT);
    expect(pitchkit).toContain("color-scheme: light;");
    expect(pitchkit).toContain("--font-display: var(--font-serif);");
    expect(pitchkit).toContain("--radius-surface: 20px;");
    expect(pitchkit).toContain("--shadow-soft-card: 0 0 0 1px var(--color-border);");
    // It owns its palette: no brand-kit page knob reaches inside it.
    expect(pitchkit).not.toMatch(/--color-(on-)?paper/);
  });

  it("studio's inverse card reads: its own light ink on the navy surface, not the amber's dark ink", () => {
    expect(token(STUDIO, "on-brand-surface")).toBe("#f3f0ea");
    expect(contrastRatio(token(STUDIO, "on-brand-surface"), token(LIGHT, "brand-surface"))).toBeGreaterThanOrEqual(7);
  });

  it("a field's placeholder on a band is the band's muted ink, never the faint disabled mix", () => {
    const tones = block(colors, '[data-tone="inverse"],\n[data-tone="field"] {');
    expect(tones).toContain("--color-text-placeholder: var(--tone-muted);");
  });

  it("dark brand reads on the dark body and surface, and white reads on it", () => {
    const brand = token(DARK, "brand");
    expect(contrastRatio(brand, token(DARK, "background-body"))).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(brand, token(DARK, "background-surface"))).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(token(DARK, "on-brand"), brand)).toBeGreaterThanOrEqual(4.5);
    // Inverse bands keep the deep navy in dark: the surface is set once on :root, not per theme,
    // so a client's own --color-brand-surface still wins inside an inverse band (it carries data-theme="dark").
    expect(token(LIGHT, "brand-surface")).toBe("#011272");
    expect(block(colors, DARK)).not.toContain("--color-brand-surface:");
  });

  it("brand outline ink reads at 4.5:1 on the brand tint, over the body and the surface (Badge active)", () => {
    const percent = (scope: string, name: string, of: string) =>
      Number(
        block(colors, scope).match(new RegExp(`--color-${name}: color-mix\\(in srgb, var\\(--color-${of}\\) (\\d+)%`))?.[1],
      ) / 100;

    // Light: the navy itself on 10% of it.
    const navy = token(LIGHT, "brand");
    expect(block(colors, LIGHT)).toContain("--color-brand-outline: var(--color-brand);");
    // Dark: the navy lifted toward white, on a share of that lifted ink.
    const lifted = mixSrgb(token(DARK, "brand"), percent(DARK, "brand-outline", "brand"), "#ffffff");

    for (const [name, scope, ink, share] of [
      ["light", LIGHT, navy, percent(LIGHT, "brand-tint", "brand")],
      ["dark", DARK, lifted, percent(DARK, "brand-tint", "brand-outline")],
    ] as const) {
      expect(share, name).toBeGreaterThan(0);
      for (const ground of ["background-body", "background-surface"]) {
        const fill = mixSrgb(ink, share, token(scope, ground));
        expect(contrastRatio(ink, fill), `${name} ${ground}`).toBeGreaterThanOrEqual(textContrastMinimum);
        // Still a tint: the pill stays visible against what it sits on.
        expect(contrastRatio(fill, token(scope, ground)), `${name} ${ground} fill`).toBeGreaterThanOrEqual(1.1);
      }
    }
  });

  it("inverts the primary on a field band, so a primary Button never matches the band", () => {
    const field = block(colors, '[data-tone="field"] {');
    expect(field).toContain("--tone-action: var(--tone-fg);");
    expect(field).toContain("--tone-on-action: var(--tone-bg);");
    const tones = block(colors, '[data-tone="inverse"],\n[data-tone="field"] {');
    expect(tones).toContain("--color-primary: var(--tone-action);");
    expect(tones).toContain("--color-on-primary: var(--tone-on-action);");
    // Hover and active follow the band after stateColors.css's theme blocks (an inverse band is also dark).
    const states = state;
    const toneStates = block(states, '[data-tone="inverse"],\n[data-tone="field"] {');
    expect(states.lastIndexOf('[data-tone="inverse"]')).toBeGreaterThan(states.lastIndexOf('[data-theme="dark"]'));
    expect(toneStates).toMatch(/--color-primary-hover: color-mix\([^;]*var\(--tone-action\)/);
    expect(toneStates).toMatch(/--color-primary-active: color-mix\([^;]*var\(--tone-action\)/);
  });

  it("dark hover steps toward the primary's ink, so a light brand primary still shows a hover", () => {
    const dark = block(state, DARK);
    expect(dark).toContain("--color-primary-hover: color-mix(in srgb, var(--color-primary) 88%, var(--color-on-primary));");
    // The default slate lifts, as it did toward white.
    const slate = token(DARK, "primary");
    const slateHover = mixSrgb(slate, 0.88, token(DARK, "on-primary"));
    expect(contrastRatio(slateHover, slate)).toBeGreaterThan(1.1);
    expect(contrastRatio(token(DARK, "on-primary"), slateHover)).toBeGreaterThanOrEqual(3);
    // A white primary with dark ink darkens (mixed with white it stayed white), and keeps its label at AA.
    const whiteHover = mixSrgb("#ffffff", 0.88, "#090909");
    expect(contrastRatio(whiteHover, "#ffffff")).toBeGreaterThan(1.2);
    expect(contrastRatio("#090909", whiteHover)).toBeGreaterThanOrEqual(textContrastMinimum);
  });

  it("inverts the primary on an inverse band too, unless the brand kit sets its own (gap 4)", () => {
    const inverse = block(colors, '[data-tone="inverse"] {');
    expect(inverse).toContain("--tone-action: var(--color-brand-surface-primary, var(--tone-fg));");
    expect(inverse).toContain("--tone-on-action: var(--color-on-brand-surface-primary, var(--tone-bg));");
  });
});
