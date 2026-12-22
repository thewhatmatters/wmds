/** @vitest-environment happy-dom */
import { createElement, type SVGProps } from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "./Button";

function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return createElement("svg", { viewBox: "0 0 24 24", "data-icon": "arrow", ...props });
}

let root: Root | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  root = undefined;
  container = undefined;
});

function render(node: ReturnType<typeof createElement>) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => {
    root?.render(node);
  });
  return container;
}

describe("Button endIcon appearance", () => {
  it("keeps the accent square by default", () => {
    const view = render(createElement(Button, { endIcon: createElement(ArrowIcon), children: "See our work" }));
    const button = view.querySelector("button")!;
    expect(button.getAttribute("data-end-icon")).toBe("square");
    const square = button.querySelector("[data-icon='arrow']")!.parentElement!.parentElement!;
    expect(square.className).toContain("bg-accent");
    expect(square.className).toContain("size-5");
  });

  it("draws the glyph alone after the label with endIconAppearance plain, at the leading icon size", () => {
    const view = render(
      createElement(Button, {
        size: "md",
        endIcon: createElement(ArrowIcon),
        endIconAppearance: "plain",
        children: "See Noor's kit",
      }),
    );
    const button = view.querySelector("button")!;
    expect(button.getAttribute("data-end-icon")).toBe("plain");
    expect(button.querySelector(".bg-accent")).toBeNull();
    const wrapper = button.querySelector("[data-icon='arrow']")!.parentElement!;
    expect(wrapper.getAttribute("aria-hidden")).toBe("true");
    expect(wrapper.className).toContain("size-4");
    expect(wrapper.parentElement).toBe(button);
    expect(button.lastElementChild).toBe(wrapper);
    expect(button.textContent).toBe("See Noor's kit");
  });
});
