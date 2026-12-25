import { expect, waitFor } from "storybook/test";

/**
 * Runs a play function's steps in forced colours (Windows high contrast). Only the test run can switch them
 * (`.storybook/vitest.setup.ts`), and only Chromium has them: under Storybook and in WebKit the steps are left out.
 */
export async function inForcedColors(run: () => Promise<void>) {
  const emulate = (globalThis as { __wmdsEmulateForcedColors?: (value: "active" | "none") => Promise<void> })
    .__wmdsEmulateForcedColors;
  if (emulate == null || !CSS.supports("forced-color-adjust", "none")) return;
  await emulate("active");
  try {
    await waitFor(() => expect(matchMedia("(forced-colors: active)").matches).toBe(true));
    await run();
  } finally {
    await emulate("none");
  }
}
