/** @vitest-environment happy-dom */
import { act, createElement, createRef, type ComponentType, type Ref } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { Input } from "../components/atoms/Input/Input";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { useMergedRefs } from "./useMergedRefs";

type Field = HTMLInputElement | HTMLTextAreaElement;
type Props = { ref?: Ref<Field>; "aria-label"?: string };

const ownRef = createRef<Field>();
function Merged({ ref = null }: Props) {
  return createElement("input", { ref: useMergedRefs(ownRef, ref) });
}

/** Renders the field with the ref; the function returned takes it off the page. */
function mount(component: unknown, ref: Ref<Field>) {
  const container = document.createElement("div");
  const root = createRoot(container);
  act(() => root.render(createElement(component as ComponentType<Props>, { ref, "aria-label": "Email" })));
  const node = container.querySelector<Field>("input, textarea");
  expect(node).not.toBeNull();
  return { node, unmount: () => act(() => root.unmount()) };
}

describe.each([
  ["Input", Input],
  ["TextArea", TextArea],
  ["useMergedRefs", Merged],
])("%s: the app's ref", (_, component) => {
  it("runs the cleanup a ref function returns, once, and doesn't call the function with null", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const { node, unmount } = mount(component, ref);
    expect(ref.mock.calls).toEqual([[node]]);
    expect(cleanup).not.toHaveBeenCalled();
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(ref.mock.calls).toEqual([[node]]);
  });

  it("calls a ref function that returns nothing with null on unmount", () => {
    const seen: (Field | null)[] = [];
    const { node, unmount } = mount(component, (element) => {
      seen.push(element);
    });
    unmount();
    expect(seen).toEqual([node, null]);
  });

  it("sets and clears a ref object", () => {
    const ref = createRef<Field>();
    const { node, unmount } = mount(component, ref);
    expect(ref.current).toBe(node);
    unmount();
    expect(ref.current).toBeNull();
  });
});

describe("useMergedRefs: the component's own ref", () => {
  it.each<[string, Ref<Field>]>([
    ["a cleanup", () => () => undefined],
    ["a ref function without one", () => undefined],
    ["a ref object", createRef<Field>()],
    ["no ref", null],
  ])("is set, and cleared on unmount, beside %s", (_, ref) => {
    const { node, unmount } = mount(Merged, ref);
    expect(ownRef.current).toBe(node);
    unmount();
    expect(ownRef.current).toBeNull();
  });
});
