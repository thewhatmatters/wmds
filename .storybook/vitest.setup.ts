import { commands } from "vitest/browser";

declare module "vitest/browser" {
  interface BrowserCommands {
    /** Emulates the system's `prefers-reduced-motion` in the test browser (Playwright `emulateMedia`). */
    emulateReducedMotion: (value: "reduce" | "no-preference") => Promise<void>;
    /** Emulates forced colours (Windows high contrast) the same way. */
    emulateForcedColors: (value: "active" | "none") => Promise<void>;
  }
}

/**
 * Story play functions can't import `vitest/browser` (Storybook loads them too), so the test run hands them the
 * media switches on `globalThis`. Under Storybook they are absent.
 */
(globalThis as { __wmdsEmulateReducedMotion?: (value: "reduce" | "no-preference") => Promise<void> }).__wmdsEmulateReducedMotion =
  (value) => commands.emulateReducedMotion(value);

(globalThis as { __wmdsEmulateForcedColors?: (value: "active" | "none") => Promise<void> }).__wmdsEmulateForcedColors = (
  value,
) => commands.emulateForcedColors(value);
