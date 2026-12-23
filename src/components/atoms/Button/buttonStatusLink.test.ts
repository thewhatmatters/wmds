/** @vitest-environment happy-dom */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button, type ButtonProps } from "./Button";

/** A **Button** on `render={<a href />}` stays that link while it has a `status`. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLElement;
let root: Root;
let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  warn.mockRestore();
});

const statusLabels = { loading: "Connecting…", success: "Connected", error: "Not connected" };

function show(props: Partial<ButtonProps>) {
  act(() =>
    root.render(createElement(Button, { render: createElement("a", { href: "#go" }), statusLabels, children: "Connect", ...props })),
  );
  return host.querySelector<HTMLElement>("[data-role]")!;
}

/** Whether a press would follow the link. */
function press(node: HTMLElement) {
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  act(() => void node.dispatchEvent(event));
  return !event.defaultPrevented;
}

describe("Button: a link with a status", () => {
  it("is one element, with the focus, from rest through every status and back", () => {
    const link = show({});
    link.focus();
    for (const status of ["loading", "success", undefined, "loading", "error", "loading", undefined] as const) {
      expect(show({ status })).toBe(link);
      expect(document.activeElement).toBe(link);
      expect(link.tagName).toBe("A");
      expect(link.getAttribute("href")).toBe("#go");
      expect(link.dataset.status).toBe(status);
      expect(link.getAttribute("aria-busy")).toBe(status === "loading" ? "true" : null);
      expect(link.getAttribute("aria-disabled")).toBe(status === "loading" ? "true" : null);
      for (const name of ["role", "tabindex", "type", "disabled"]) expect(link.hasAttribute(name), name).toBe(false);
    }
    expect(warn).not.toHaveBeenCalled();
  });

  it("follows the first press, and none while it waits", () => {
    const onClick = vi.fn(() => show({ status: "loading", onClick }));
    const link = show({ onClick });
    expect(press(link)).toBe(true);
    expect(link.dataset.status).toBe("loading");
    expect(press(link)).toBe(false);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("can be tried again after an error, unless disableOnError", () => {
    expect(press(show({ status: "error" }))).toBe(true);
    const link = show({ status: "error", disableOnError: true });
    expect(link.getAttribute("aria-disabled")).toBe("true");
    expect(press(link)).toBe(false);
  });

  it.each(["row", "nav"] as const)("layout %s with a status is still a plain button, and warns", (layout) => {
    expect(show({ layout, status: "loading" }).tagName).toBe("BUTTON");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`\`layout="${layout}"\` is mutually exclusive with \`status\``));
  });

  it("still warns for render on a row, and for external with a status", () => {
    show({ layout: "row" });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("`render` is supported on"));
    show({ external: true, status: "loading" });
    expect(warn).toHaveBeenCalledWith("[WMDS Button] `external` is mutually exclusive with `status`.");
  });
});
