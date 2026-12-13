import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StickyHeader } from "./StickyHeader";

describe("StickyHeader server render", () => {
  it("renders the expanded part and an inert, hidden collapsed row, not yet sticky", () => {
    const html = renderToString(
      createElement(StickyHeader, {
        as: "aside",
        "aria-label": "Your kit",
        expanded: createElement("p", null, "Full strip"),
        collapsed: createElement("p", null, "Row"),
      }),
    );
    expect(html).toContain('data-state="expanded"');
    expect(html).toContain("Full strip");
    expect(html).toMatch(/inert="" aria-hidden="true"[^>]*><p>Row/);
    // Sticky only once measured, so the first paint never pins the whole strip.
    expect(html).toContain("position:relative");
  });

  it("renders the row alone, in the flow, for a collapsed state", () => {
    const html = renderToString(
      createElement(StickyHeader, {
        state: "collapsed",
        expanded: createElement("p", null, "Full strip"),
        collapsed: createElement("p", null, "Row"),
      }),
    );
    expect(html).not.toContain("Full strip");
    expect(html).toContain("height:60px");
  });
});
