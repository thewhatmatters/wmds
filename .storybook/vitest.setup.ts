import { commands } from "vitest/browser";

declare module "vitest/browser" {
  interface BrowserCommands {
    /** Emulates the system's `prefers-reduced-motion` in the test browser (Playwright `emulateMedia`). */
    emulateReducedMotion: (value: "reduce" | "no-preference") => Promise<void>;
  }
}

/**
 * Story play functions can't import `vitest/browser` (Storybook loads them too), so the test run hands them the
 * media switch on `globalThis`. Under Storybook it is absent.
 */
(globalThis as { __wmdsEmulateReducedMotion?: (value: "reduce" | "no-preference") => Promise<void> }).__wmdsEmulateReducedMotion =
  (value) => commands.emulateReducedMotion(value);
