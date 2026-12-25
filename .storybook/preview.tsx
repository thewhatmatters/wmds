import type { Preview } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { storybookViewports } from "../src/lib/viewports";
import { fontsLoaded } from "../src/storybook/fontsLoaded";
import { pageAtRest } from "../src/storybook/pageAtRest";
import "../src/styles/global.css";
import "./docs.css";
import "./docs-preview.css";

type WmdsLayout = "centered" | "padded" | "fullscreen";

function PreviewShell({
  children,
  globals,
  viewMode,
  parameters,
}: {
  children: ReactNode;
  globals: { theme?: string; look?: string };
  viewMode: string;
  parameters: { wmdsLayout?: WmdsLayout };
}) {
  const wmdsLayout = parameters.wmdsLayout ?? "centered";
  const isFullscreen = wmdsLayout === "fullscreen";
  const isPadded = wmdsLayout === "padded";
  /** `light` is the bare root; every other toolbar theme is a `data-theme` value (colors.css). */
  const theme = globals.theme && globals.theme !== "light" ? globals.theme : undefined;
  const look = globals.look === "terminal" ? "terminal" : undefined;

  /** Sync toolbar theme to :root so autodocs preview chrome picks up token swaps. */
  useEffect(() => {
    if (theme) {
      document.documentElement.dataset.theme = theme;
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [theme]);

  /** Toolbar look (default or terminal) on :root, beside the theme; see src/theme/looks/. */
  useEffect(() => {
    if (look) document.documentElement.dataset.look = look;
    else document.documentElement.removeAttribute("data-look");
  }, [look]);

  /** Canvas tab — Guides pages and full-page patterns use `wmdsLayout: "fullscreen"`. */
  const storyShellClass = isFullscreen
    ? "flex h-[100svh] min-h-[100svh] w-full flex-col"
    : isPadded
      ? "w-full p-6"
      : "flex min-h-[min(100svh,640px)] w-full items-center justify-center p-6";

  /** Autodocs — fill stretched preview block (see docs-preview.css). */
  const docsShellClass = isFullscreen
    ? "flex h-[100svh] min-h-[100svh] w-full flex-col"
    : isPadded
      ? "min-h-full w-full p-6"
      : "flex min-h-full w-full items-center justify-center p-6";

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-theme={theme}
        className={[
          "bg-body text-fg font-sans w-full",
          viewMode === "story" ? storyShellClass : docsShellClass,
        ].join(" ")}
      >
        {children}
      </div>
    </MotionConfig>
  );
}

const preview: Preview = {
  /** Before the first story, so no play function measures text in a fallback font. */
  beforeAll: () => fontsLoaded(),
  /** Before the accessibility check, which is an `afterEach` of its addon: those run last to first. */
  afterEach: () => pageAtRest(),
  globalTypes: {
    theme: {
      description: "Token set: light, dark, or a PitchKit kit theme (soft, paper, studio, report, pitchkit)",
      defaultValue: "light",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
          { value: "soft", title: "Soft (kit)" },
          { value: "paper", title: "Paper (kit)" },
          { value: "studio", title: "Studio (kit)" },
          { value: "report", title: "Report (kit)" },
          { value: "pitchkit", title: "Pitchkit (kit)" },
        ],
        dynamicTitle: true,
      },
    },
    look: {
      description: "WMDS look: default, or terminal (Cadre v1, data-look=\"terminal\")",
      defaultValue: "default",
      toolbar: {
        title: "Look",
        icon: "paintbrush",
        items: [
          { value: "default", title: "Default" },
          { value: "terminal", title: "Terminal" },
        ],
        dynamicTitle: true,
      },
    },
    viewport: {
      description: "WMDS viewport tier — matches Tailwind breakpoints in src/lib/viewports.ts",
      toolbar: {
        title: "Viewport",
        icon: "desktop",
        items: [
          { value: "mobile", title: "Mobile (390px)", icon: "mobile" },
          { value: "tablet", title: "Tablet (768px)", icon: "tablet" },
          { value: "desktop", title: "Desktop (1280px)", icon: "desktop" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => (
      <PreviewShell
        globals={context.globals}
        viewMode={context.viewMode}
        parameters={context.parameters}
      >
        <Story />
      </PreviewShell>
    ),
  ],
  parameters: {
    options: {
      /**
       * Sidebar order (ADR-0026, amended 2026-10-03 and 2026-11-05): Start here → Guides →
       * Foundations → Components → Contributing → Internal. Start here is what a first visitor sees. Components → Overview leads its section;
       * everything else is A–Z by path segment. Atomic tiers stay an implementation
       * detail of src/components.
       * Self-contained on purpose — Storybook evaluates this function on its own.
       */
      storySort: (a, b) => {
        const sections = ["Start here", "Guides", "Foundations", "Components", "Contributing", "Internal"];
        const pinned = { Components: "Overview" };
        const aParts = (a.title ?? "").split("/");
        const bParts = (b.title ?? "").split("/");
        const rank = (section) => {
          const index = sections.indexOf(section);
          return index === -1 ? sections.length : index;
        };
        const sectionDelta = rank(aParts[0]) - rank(bParts[0]);
        if (sectionDelta !== 0) return sectionDelta;
        const first = pinned[aParts[0]];
        if (first && aParts[1] !== bParts[1]) {
          if (aParts[1] === first) return -1;
          if (bParts[1] === first) return 1;
        }
        const depth = Math.max(aParts.length, bParts.length);
        for (let i = 1; i < depth; i += 1) {
          const delta = (aParts[i] ?? "").localeCompare(bParts[i] ?? "", undefined, { numeric: true, sensitivity: "base" });
          if (delta !== 0) return delta;
        }
        return 0;
      },
    },
    /**
     * Storybook `layout: fullscreen` keeps the iframe from shrink-wrapping content.
     * Specimen centering / padding is owned by `wmdsLayout` in PreviewShell.
     */
    layout: "fullscreen",
    wmdsLayout: "centered",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "error",
      config: {
        rules: [
          {
            // One rule, one element. In WebKit, Base UI gives the hidden focus guards beside a popover `role="button"`
            // with no name, so that VoiceOver's cursor lands on one and is sent on into the panel; a name would be read
            // out as a button that isn't there. Everything else with these roles still needs a name. This is axe's own
            // selector less the guards. See **Components/Popover** and `Internal/Interactions/Popover focus guards`.
            id: "aria-command-name",
            selector: '[role="link"], [role="button"]:not([data-base-ui-focus-guard]), [role="menuitem"]',
          },
        ],
      },
    },
    viewport: {
      options: storybookViewports,
    },
    /** Show code is opt-in — Pattern stories set `storyCopySource()` only. */
    docs: {
      source: {
        disable: true,
      },
    },
  },
  initialGlobals: {
    viewport: { value: "desktop", isRotated: false },
  },
};

export default preview;
