/**
 * Static composition audit — molecules / organisms must compose atoms (ADR-0002, atomic-composition rule).
 * Run via the hidden Internal/Audits/Composition fixture or `npm run validate:composition`.
 */

export type CompositionTier = "molecules" | "organisms";

export interface CompositionAuditRule {
  id: string;
  message: string;
  composeFrom: string;
  /** Return true when the line is a violation. */
  testLine: (line: string) => boolean;
}

export interface CompositionViolation {
  file: string;
  line: number;
  ruleId: string;
  message: string;
  composeFrom: string;
  snippet: string;
}

export interface CompositionShellException {
  /** Path suffix — e.g. `components/molecules/Chip/Chip.tsx` */
  file: string;
  ruleId: string;
  reason: string;
}

/** @deprecated Use `CompositionShellException`. */
export type CompositionAllowlistEntry = CompositionShellException;

export interface CompositionAuditReport {
  tier: CompositionTier;
  scannedFiles: string[];
  violations: CompositionViolation[];
  /** Hits covered by documented molecule/organism shells — not composition gaps. */
  shellExceptions: Array<CompositionViolation & { reason: string }>;
  /** Unresolved hits — must stay empty for CI to pass. */
  openGaps: CompositionViolation[];
  passed: boolean;
}

/** Approved shell affordances — keep reasons in sync with Storybook Anatomy. */
export const compositionShellExceptions: CompositionShellException[] = [
  {
    file: "components/molecules/VideoPlayer/VideoPlayer.tsx",
    ruleId: "lucide-import",
    reason: "VideoPlayer owns the Play / Pause and Volume2 / VolumeX glyphs it passes to the IconButtons in its control bar.",
  },
  {
    file: "components/organisms/Chart/ChartCartesian.tsx",
    ruleId: "lucide-import",
    reason: "Chart.Cartesian owns the post-type glyphs (Image, Clapperboard, GalleryHorizontalEnd, Type) on a pin whose picture is missing or fails — decorative and aria-hidden, like the chart's marks.",
  },
  {
    file: "components/organisms/Carousel/Carousel.tsx",
    ruleId: "lucide-import",
    reason: "Carousel owns the Pause / Play glyphs on its autoplay control (IconButton): moving content must be stoppable (WCAG 2.2.2); and the ChevronLeft / ChevronRight glyphs on its `controls` (IconButton), under the row or on the picture.",
  },
  {
    file: "components/molecules/ReorderList/ReorderList.tsx",
    ruleId: "lucide-import",
    reason: "ReorderList owns its six-dot drag handle (decorative, pointer only) and the ArrowUp / ArrowDown glyphs it passes to its IconButtons.",
  },
  {
    file: "components/molecules/Accordion/Accordion.tsx",
    ruleId: "lucide-import",
    reason: "Accordion owns the built-in disclosure chevron (ButtonIcon inside the molecule shell).",
  },
  {
    file: "components/molecules/Accordion/Accordion.tsx",
    ruleId: "raw-button",
    reason: "Accordion owns the full-width disclosure trigger — not an action Button.",
  },
  {
    file: "components/molecules/Breadcrumb/Breadcrumb.tsx",
    ruleId: "lucide-import",
    reason: "Breadcrumb owns its chevron separator (ButtonIcon) and the collapsed-path ellipsis passed to IconButton.",
  },
  {
    file: "components/molecules/Combobox/Combobox.tsx",
    ruleId: "lucide-import",
    reason: "Combobox owns the leading search glyph that tells a searchable select from a Select (Input `icon`), and the X it passes to its clear IconButton inset.",
  },
  {
    file: "components/molecules/Chip/Chip.tsx",
    ruleId: "lucide-import",
    reason: "Lucide glyph passed to IconButton inset for removable dismiss.",
  },
  {
    file: "components/molecules/Chip/Chip.tsx",
    ruleId: "raw-button",
    reason: "Chip owns the filter/toggle shell (aria-pressed segment control).",
  },
  {
    file: "components/molecules/Stat/Stat.tsx",
    ruleId: "raw-button",
    reason: "Stat.Tab owns the whole tile as a `role=\"tab\"` element (roving tabindex in Stat.Group's tablist) — not an action Button; its info action stays an IconButton outside the tab.",
  },
  {
    file: "components/molecules/CodeInput/CodeInput.tsx",
    ruleId: "lucide-import",
    reason: "CodeInput owns the alert glyph (Lucide CircleAlert in ButtonIcon) that leads its error message.",
  },
  {
    file: "components/molecules/EmbedPlayer/EmbedPlayer.tsx",
    ruleId: "lucide-import",
    reason: "EmbedPlayer owns the Play glyph it passes to the ghost Button on its still.",
  },
  {
    file: "components/molecules/ResendButton/ResendButton.tsx",
    ruleId: "lucide-import",
    reason: "ResendButton owns its clock glyph (ButtonIcon) on the countdown line and the resend glyph passed to Button icon.",
  },
  {
    file: "components/molecules/CopyField/CopyField.tsx",
    ruleId: "lucide-import",
    reason: "CopyField owns the copy glyph (Lucide Copy) passed to Button icon. The confirmation check is Button's status glyph.",
  },
  {
    file: "components/molecules/Notice/Notice.tsx",
    ruleId: "lucide-import",
    reason: "Notice owns its tone glyphs (passed to Badge iconOnly, as in Toast) and the dismiss X (passed to IconButton).",
  },
  {
    file: "components/molecules/Dropdown/DropdownItem.tsx",
    ruleId: "lucide-import",
    reason: "Dropdown.Item owns the selected-state check in the end slot (listbox pattern).",
  },
  {
    file: "components/molecules/Dropdown/DropdownItem.tsx",
    ruleId: "raw-button",
    reason: "Dropdown.Item owns the menu/listbox row shell — not an action Button.",
  },
  {
    file: "components/molecules/FloatingActionButton/FloatingActionButton.tsx",
    ruleId: "lucide-import",
    reason: "FloatingActionButton owns default Plus / X glyphs passed through IconButton.",
  },
  {
    file: "components/molecules/Select/Select.tsx",
    ruleId: "lucide-import",
    reason: "Select owns the combobox trigger chevron (ButtonIcon inside the molecule shell).",
  },
  {
    file: "components/molecules/Select/Select.tsx",
    ruleId: "raw-button",
    reason: "Select owns the combobox trigger button — options compose Dropdown.Item.",
  },
  {
    file: "components/molecules/SegmentedControl/SegmentedControlItem.tsx",
    ruleId: "raw-button",
    reason: "SegmentedControl owns the connected segment radio shell — not an action Button.",
  },
  {
    file: "components/molecules/IndexList/IndexList.tsx",
    ruleId: "lucide-import",
    reason: "IndexList owns the preview disclosure chevron (Lucide ChevronDown) passed to IconButton, and the row-link arrows (Lucide ArrowRight, ArrowUpRight).",
  },
  {
    file: "components/molecules/LinkTile/LinkTile.tsx",
    ruleId: "lucide-import",
    reason: "LinkTile owns the external mark after its title (Lucide SquareArrowOutUpRight, as TextLink external).",
  },
  {
    file: "components/molecules/Testimonial/Testimonial.tsx",
    ruleId: "lucide-import",
    reason: "Testimonial owns the star glyph of its rating (Lucide Star, five in one named picture).",
  },
  {
    file: "components/molecules/PromptBar/PromptBar.tsx",
    ruleId: "lucide-import",
    reason: "PromptBar owns the send glyph (Lucide ArrowRight) passed to IconButton.",
  },
  {
    file: "components/molecules/SelectableCard/SelectableCard.tsx",
    ruleId: "lucide-import",
    reason: "SelectableCard owns the checked-state Lucide check passed into Badge iconOnly.",
  },
  {
    file: "components/molecules/TaskRows/TaskRows.tsx",
    ruleId: "lucide-import",
    reason: "Check / X passed into Badge iconOnly for default status leading marks.",
  },
  {
    file: "components/organisms/MoreMenu/MoreMenu.tsx",
    ruleId: "lucide-import",
    reason: "MoreMenu owns the built-in kebab trigger glyph (IconButton shell).",
  },
  {
    file: "components/organisms/FilterPanel/FilterPanel.tsx",
    ruleId: "lucide-import",
    reason: "FilterPanel.Trigger owns its default glyph (Lucide SlidersHorizontal) passed to Button `icon`.",
  },
  {
    file: "components/organisms/ChatDock/ChatDock.tsx",
    ruleId: "lucide-import",
    reason:
      "ChatDock owns the inline follow-up glyph (Lucide CornerDownRight) passed to ButtonIcon, and the reply row glyphs (Copy, Check, ThumbsUp, ThumbsDown) passed to IconButton.",
  },
  {
    file: "components/organisms/ChatDock/ChatDockGate.tsx",
    ruleId: "lucide-import",
    reason: "ChatDock.Gate owns its step controls' glyphs (Lucide ChevronLeft, ChevronRight, X) passed to IconButton.",
  },
  {
    file: "components/organisms/Dialog/OverlayPanelHeader.tsx",
    ruleId: "lucide-import",
    reason: "OverlayPanelHeader owns the built-in dismiss glyph (IconButton close).",
  },
  {
    file: "components/organisms/MoreMenu/MoreMenu.tsx",
    ruleId: "raw-button",
    reason:
      "MoreMenu owns the `avatar` trigger — a 40px circle around an Avatar (photo or initials). IconButton sizes are 28 / 36 / 44 / 48px and its icon slot sizes a glyph, not a picture; with `avatar.label` the name and an arrow stand beside that picture in the same button. It also owns the `triggerAppearance=\"link\"` text trigger — underlined words with no fill, 44px tall: every Button role paints a fill or an edge, and TextLink is an anchor, not a menu button.",
  },
  {
    file: "components/organisms/IntakeModal/IntakeModal.tsx",
    ruleId: "lucide-import",
    reason: "IntakeModal owns the built-in dismiss glyph (IconButton close).",
  },
  {
    file: "components/organisms/Chart/Chart.tsx",
    ruleId: "inline-svg",
    reason: "Chart owns visx-composed SVG marks (SegmentedBar) — ADR-0012.",
  },
  {
    file: "components/organisms/Chart/ChartSegmentedRing.tsx",
    ruleId: "inline-svg",
    reason: "Chart.SegmentedRing owns the segmented radial meter SVG — ADR-0012.",
  },
  {
    file: "components/organisms/Chart/ChartCartesian.tsx",
    ruleId: "inline-svg",
    reason: "Chart.Cartesian owns visx-composed SVG (Area, axes, grid, no-data hatch, crosshair) — ADR-0012, ADR-0015, ADR-0027.",
  },
  {
    file: "components/organisms/Chart/ChartDistributionStrip.tsx",
    ruleId: "inline-svg",
    reason: "Chart.DistributionStrip owns visx-composed SVG marks and axis — ADR-0015.",
  },
  {
    file: "components/organisms/Chart/ChartHeatmap.tsx",
    ruleId: "inline-svg",
    reason: "Chart.Heatmap owns visx-composed SVG cells and categorical labels — ADR-0015.",
  },
  {
    file: "components/organisms/Chart/ChartForcedDash.tsx",
    ruleId: "inline-svg",
    reason: "Chart owns the key of a third or later line in forced colours: the dash the plot draws there.",
  },
  {
    file: "components/organisms/Chart/ChartReferenceDash.tsx",
    ruleId: "inline-svg",
    reason: "The reference series key draws the plotted dash (SVG stroke + dasharray) for Chart.Legend and the Cartesian tooltip — ADR-0015.",
  },
  {
    file: "components/organisms/Chart/ChartUnitGrid.tsx",
    ruleId: "inline-svg",
    reason: "Chart.UnitGrid owns visx-composed SVG unit marks — ADR-0015.",
  },
  {
    file: "components/organisms/AppShell/AppShell.tsx",
    ruleId: "lucide-import",
    reason: "AppShell owns the sidebar toggle glyph (Lucide PanelLeft) passed to IconButton.",
  },
  {
    file: "components/organisms/Tab/Tab.tsx",
    ruleId: "raw-button",
    reason: "Tab owns the WAI-ARIA tab trigger and responsive More overflow trigger shells.",
  },
  {
    file: "components/organisms/Tab/Tab.tsx",
    ruleId: "lucide-import",
    reason: "Tab owns the More overflow disclosure glyph inside its trigger shell.",
  },
  {
    file: "components/organisms/SiteNav/SiteNav.tsx",
    ruleId: "lucide-import",
    reason: "SiteNav owns the mega-menu chevron and mobile Menu trigger glyph (IconButton shell).",
  },
  {
    file: "components/organisms/Toast/Toast.tsx",
    ruleId: "lucide-import",
    reason: "Toast owns built-in status glyphs passed to Badge and the dismiss glyph passed to IconButton.",
  },
];

/**
 * Registry of known composition debt — must stay empty.
 * Add an entry only while fixing a gap; remove when resolved. CI fails when non-empty.
 */
export const compositionTrackedOpenGaps: CompositionShellException[] = [];

/** @deprecated Use `compositionShellExceptions`. */
export const compositionAuditAllowlist = compositionShellExceptions;

export const compositionAuditRules: CompositionAuditRule[] = [
  {
    id: "lucide-import",
    message: "Do not import lucide-react in molecules/organisms.",
    composeFrom: "ButtonIcon / BadgeIcon / IconButton — pass icons from stories or extend an atom",
    testLine: (line) => /from\s+["']lucide-react["']/.test(line),
  },
  {
    id: "raw-button",
    message: "Raw <button> in component TSX.",
    composeFrom: "Button / IconButton",
    testLine: (line) => /<button\b/.test(line),
  },
  {
    id: "semantic-fill-in-tsx",
    message: "Semantic status/brand fill utility in TSX — belongs in *Styles.ts or an atom.",
    composeFrom: "Badge / Button / *Styles.ts",
    testLine: (line) =>
      /\bbg-(success|error|warning|info|primary|destructive)(?:-muted|-hover|-active)?\b/.test(line),
  },
  {
    id: "raw-typography",
    message: "Raw Tailwind typography utility in component TSX.",
    composeFrom: "typographyClass() from src/lib/typography.ts",
    testLine: (line) => {
      if (line.includes("typographyClass(")) {
        return false;
      }
      return /\btext-(xs|sm|base|lg|xl)\b/.test(line) || /\bfont-(medium|semibold|bold)\b/.test(line);
    },
  },
  {
    id: "local-icon-wrapper",
    message: "Hand-rolled SVG sizing wrapper.",
    composeFrom: "ButtonIcon / BadgeIcon",
    testLine: (line) => /\[&_svg\]/.test(line) || /\[&>svg\]/.test(line),
  },
  {
    id: "inline-svg",
    message: "Inline SVG markup in a molecule/organism.",
    composeFrom: "Status / ButtonSpinner / Lucide via atoms",
    testLine: (line) => /<svg\b/.test(line),
  },
  {
    id: "local-icon-component",
    message: "Molecule-local *Icon.tsx wrapper file.",
    composeFrom: "ButtonIcon / BadgeIcon",
    testLine: () => false,
  },
];

function normalizeAuditPath(file: string): string {
  return file.replace(/\\/g, "/").replace(/^src\//, "");
}

export function shouldScanCompositionFile(path: string): boolean {
  const normalized = normalizeAuditPath(path);
  if (!normalized.includes("/molecules/") && !normalized.includes("/organisms/")) {
    return false;
  }
  if (normalized.endsWith(".stories.tsx")) {
    return false;
  }
  /** Storybook-only specimens colocated with the organism (icons allowed at the fixture). */
  if (/Specimen\.tsx?$/.test(normalized)) {
    return false;
  }
  if (normalized.endsWith("Styles.ts") || normalized.endsWith("styles.ts")) {
    return false;
  }
  return normalized.endsWith(".tsx") || normalized.endsWith(".ts");
}

function isShellException(
  file: string,
  ruleId: string,
  shellExceptions: CompositionShellException[],
): boolean {
  const normalized = normalizeAuditPath(file);
  return shellExceptions.some(
    (entry) => entry.ruleId === ruleId && normalized.endsWith(entry.file.replace(/^src\//, "")),
  );
}

function findShellExceptionReason(
  file: string,
  ruleId: string,
  shellExceptions: CompositionShellException[],
): string | undefined {
  const normalized = normalizeAuditPath(file);
  return shellExceptions.find(
    (entry) => entry.ruleId === ruleId && normalized.endsWith(entry.file.replace(/^src\//, "")),
  )?.reason;
}

export function auditCompositionSources(
  sources: Record<string, string>,
  options?: {
    /** @deprecated Use `shellExceptions`. */
    allowlist?: CompositionShellException[];
    shellExceptions?: CompositionShellException[];
    tier?: CompositionTier;
  },
): CompositionAuditReport {
  const shellExceptions = options?.shellExceptions ?? options?.allowlist ?? compositionShellExceptions;
  const violations: CompositionViolation[] = [];

  const scannedFiles = Object.keys(sources)
    .filter(shouldScanCompositionFile)
    .sort();

  for (const file of scannedFiles) {
    const baseName = file.split("/").pop() ?? "";
    if (/Icon\.tsx$/i.test(baseName) && !baseName.startsWith("Button") && !baseName.startsWith("Badge")) {
      violations.push({
        file,
        line: 1,
        ruleId: "local-icon-component",
        message: compositionAuditRules.find((rule) => rule.id === "local-icon-component")!.message,
        composeFrom: "ButtonIcon / BadgeIcon",
        snippet: baseName,
      });
    }

    const content = sources[file];
    const lines = content.split("\n");

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("*")) {
        continue;
      }

      for (const rule of compositionAuditRules) {
        if (rule.id === "local-icon-component") {
          continue;
        }
        if (!rule.testLine(line)) {
          continue;
        }

        violations.push({
          file,
          line: index + 1,
          ruleId: rule.id,
          message: rule.message,
          composeFrom: rule.composeFrom,
          snippet: trimmed.slice(0, 120),
        });
      }
    }
  }

  const shellExceptionHits: Array<CompositionViolation & { reason: string }> = [];
  const openGaps: CompositionViolation[] = [];

  for (const violation of violations) {
    if (isShellException(violation.file, violation.ruleId, shellExceptions)) {
      shellExceptionHits.push({
        ...violation,
        reason: findShellExceptionReason(violation.file, violation.ruleId, shellExceptions) ?? "Shell exception",
      });
    } else {
      openGaps.push(violation);
    }
  }

  return {
    tier: options?.tier ?? "molecules",
    scannedFiles,
    violations,
    shellExceptions: shellExceptionHits,
    openGaps,
    passed: openGaps.length === 0 && compositionTrackedOpenGaps.length === 0,
  };
}

export function formatCompositionAuditReport(report: CompositionAuditReport): string {
  if (compositionTrackedOpenGaps.length > 0) {
    return [
      `Composition audit failed — ${compositionTrackedOpenGaps.length} tracked open gap(s) in compositionTrackedOpenGaps:`,
      ...compositionTrackedOpenGaps.map(
        (entry) => `  ${entry.file} [${entry.ruleId}] ${entry.reason}`,
      ),
    ].join("\n");
  }

  if (report.passed) {
    return [
      `Composition audit passed (${report.scannedFiles.length} files).`,
      report.shellExceptions.length > 0
        ? `${report.shellExceptions.length} approved shell exception(s) documented.`
        : "No shell exceptions.",
    ].join("\n");
  }

  const lines = [
    `Composition audit failed — ${report.openGaps.length} open gap(s):`,
    ...report.openGaps.map(
      (violation) =>
        `  ${violation.file}:${violation.line} [${violation.ruleId}] ${violation.message} → ${violation.composeFrom}`,
    ),
  ];
  return lines.join("\n");
}
