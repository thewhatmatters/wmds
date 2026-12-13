import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Popover } from "./Popover";

describe("Popover server render", () => {
  it("renders the trigger with its popup semantics and no closed popup", () => {
    const html = renderToString(
      createElement(
        Popover,
        { phone: "sheet" },
        createElement(Popover.Trigger, { render: createElement("button", { type: "button" }, "Share") }),
        createElement(Popover.Content, { title: "Share your kit" }, "Body"),
      ),
    );
    expect(html).toContain("Share");
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("Share your kit");
  });
});
