import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppShell } from "./AppShell";

function shell(props: Record<string, unknown> = {}) {
  return createElement(
    AppShell,
    {
      labels: { rail: "Your kit" },
      rail: createElement("p", null, "Kit card"),
      railStrip: createElement("p", null, "Kit strip"),
      ...props,
    },
    createElement("h1", null, "Today"),
  );
}

describe("AppShell content rail, server render", () => {
  it("renders the rail as a named aside, the strip, and main, with no title bar", () => {
    const html = renderToString(shell());
    expect(html).toMatch(/<aside aria-label="Your kit"[^>]*>.*Kit card/);
    expect(html).toContain("Kit strip");
    expect(html).toContain("<main");
    expect(html).not.toContain("<header");
  });

  it("puts the rail before main with railSide start, and after it with end", () => {
    const start = renderToString(shell());
    expect(start.indexOf("Kit card")).toBeLessThan(start.indexOf("<main"));
    const end = renderToString(shell({ railSide: "end" }));
    expect(end.indexOf("Kit card")).toBeGreaterThan(end.indexOf("<main"));
  });

  it("sets the rail width as a custom property", () => {
    expect(renderToString(shell({ railWidth: "30rem" }))).toContain("--app-shell-rail-width:30rem");
  });

  it("drops the strip with railBelowLg hidden", () => {
    expect(renderToString(shell({ railBelowLg: "hidden" }))).not.toContain("Kit strip");
  });

  it("keeps the title bar when a title is given", () => {
    expect(renderToString(shell({ title: "Kit" }))).toContain("<h1");
  });
});
