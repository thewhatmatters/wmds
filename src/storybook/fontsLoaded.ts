/**
 * Loads the fonts WMDS ships before the first story of a file is drawn.
 *
 * A browser asks for a font when the first text that uses it is drawn, and shows the next font in the list until it is
 * there. On a slow machine a play function could measure that one: a menu 303px wide in place of 296px.
 * `.storybook/preview.tsx` runs this once per page. A font that can't be loaded is an error, not another width.
 */
export async function fontsLoaded() {
  // One load per face, for its Latin part: the other parts are for text no story measures.
  const faces = new Set([...document.fonts].map(({ style, weight, family }) => `${style} ${weight.split(" ")[0]} 16px "${family.replace(/["']/g, "")}"`));
  await Promise.all([...faces].map((face) => document.fonts.load(face, "Aa0")));
}
