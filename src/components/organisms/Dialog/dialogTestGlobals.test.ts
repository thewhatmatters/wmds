// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sheet } from "../Sheet/Sheet";
import { AlertDialog } from "./AlertDialog";
import { Dialog } from "./Dialog";

/**
 * An app that sets up jsdom by hand puts a short list of its globals on the page. Opening an overlay needs no more of
 * them than it did in 0.9.13, so an update never asks for another test setup.
 */
const notNeeded = ["NodeFilter", "Range", "DOMRect", "DOMRectReadOnly", "Selection", "TreeWalker", "NodeList", "CSSStyleDeclaration", "HTMLCollection", "ShadowRoot"];

const onOpenChange = () => undefined;
const overlays = {
  Dialog: createElement(Dialog, { open: true, onOpenChange, children: createElement(Dialog.Content, { title: "Notification settings" }, createElement(Dialog.Body, null, "Body")) }),
  AlertDialog: createElement(AlertDialog, { open: true, onOpenChange, title: "Disconnect Instagram?", confirmLabel: "Disconnect", showClose: true, onConfirm: onOpenChange }),
  Sheet: createElement(Sheet, { open: true, onOpenChange, children: createElement(Sheet.Content, { title: "Edit profile", children: "Body" }) }),
};

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe("overlays in an app's own jsdom setup", () => {
  it.each(Object.entries(overlays))("%s opens without globals 0.9.13 did not need", async (_, overlay) => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
    for (const name of notNeeded) {
      vi.stubGlobal(name, undefined);
      Reflect.deleteProperty(globalThis, name);
    }
    const root = createRoot(document.body.appendChild(document.createElement("div")));
    await act(async () => root.render(overlay));
    expect(document.querySelector("[role=dialog], [role=alertdialog]")).not.toBeNull();
    await act(async () => root.unmount());
  });
});
