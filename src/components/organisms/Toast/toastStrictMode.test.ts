/** @vitest-environment happy-dom */
import { MotionGlobalConfig } from "motion/react";
import { act, createElement, Fragment, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster, toast, type ToasterProps } from "./Toast";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
const read = () => [...document.querySelectorAll("[data-toast-announcer] p")].map((node) => node.textContent);
const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

beforeEach(() => {
  // happy-dom reports every canceled animation as an error.
  MotionGlobalConfig.skipAnimations = true;
  vi.useFakeTimers();
  const container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => {
    toast.dismiss();
    root.unmount();
  });
  MotionGlobalConfig.skipAnimations = false;
  vi.useRealTimers();
  document.body.innerHTML = "";
});

const places: [string, ToasterProps][] = [
  ["in a list", { layout: "list" }],
  ["in the deck, with an announcement", {}],
  ["above an element", { above: null }],
];

describe.each([
  ["StrictMode", StrictMode],
  ["no StrictMode", Fragment],
])("Toaster reads messages out: %s", (_mode, wrapper) => {
  it.each(places)("%s: the first one and the next, once each", async (_place, props) => {
    toast.add({ title: "First", announcement: "First", duration: null });
    await act(async () => root.render(createElement(wrapper, null, createElement(Toaster, props))));
    expect(read()).toEqual([]);
    await wait(150);
    expect(read()).toEqual(["First"]);
    await act(async () => void toast.add({ title: "Second", announcement: "Second", duration: null }));
    await wait(150);
    expect(read()).toEqual(["First", "Second"]);
    await wait(5000);
    expect(read()).toEqual([]);
  });
});
