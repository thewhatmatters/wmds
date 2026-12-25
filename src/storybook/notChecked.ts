/**
 * For a play function that can't do its check where it runs. In the test run that is a failure: a story that checks
 * nothing must not pass. Opened in Storybook the story stays on screen, and the console says what was not checked.
 */
export function notChecked(what: string, needs: string) {
  const message = `Not checked: ${what}. It needs ${needs}.`;
  // Only the test run has the media switches (`.storybook/vitest.setup.ts`).
  if ("__wmdsEmulateReducedMotion" in globalThis) throw new Error(message);
  console.warn(message);
}
