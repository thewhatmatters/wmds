/**
 * A story's `beforeEach` for exact phone widths: a phone draws its scrollbars over the page, but headless Chromium on
 * Linux (CI) gives them 15px, so "320" would be 305 wide.
 */
export function phoneScrollbars() {
  const style = document.createElement("style");
  style.textContent = "* { scrollbar-width: none !important; }";
  document.head.append(style);
  return () => style.remove();
}
