/** @vitest-environment happy-dom */
import { act, createElement, createRef, type ComponentType, type Ref } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "../components/atoms/Checkbox/Checkbox";
import { Input } from "../components/atoms/Input/Input";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { CodeInput } from "../components/molecules/CodeInput/CodeInput";
import { CopyField } from "../components/molecules/CopyField/CopyField";
import { VideoPlayer } from "../components/molecules/VideoPlayer/VideoPlayer";
import { ChatDockGate } from "../components/organisms/ChatDock/ChatDockGate";
import { useMergedRefs } from "./useMergedRefs";

type Field = HTMLElement;
type Props = { ref?: Ref<Field>; [name: string]: unknown };

const ownRef = createRef<Field>();
function Merged({ ref = null }: Props) {
  return createElement("input", { ref: useMergedRefs(ownRef, ref) });
}

/** `playRef` is a prop of its own: the same rules for it. */
function PlayButton({ ref }: Props) {
  return createElement(VideoPlayer, {
    "aria-label": "Reel",
    source: { status: "pending" },
    playRef: ref as Ref<HTMLButtonElement>,
  });
}

/** Renders the component with the ref; the function returned takes it off the page. */
function mount(component: unknown, ref: Ref<Field>, props: Props = {}, part = "input, textarea") {
  const container = document.createElement("div");
  const root = createRoot(container);
  act(() => root.render(createElement(component as ComponentType<Props>, { "aria-label": "Email", ...props, ref })));
  const node = container.querySelector<Field>(part);
  expect(node).not.toBeNull();
  return { node, unmount: () => act(() => root.unmount()) };
}

const nothing = () => undefined;

describe.each<[string, unknown, Props?, string?]>([
  ["Input", Input],
  ["TextArea", TextArea],
  ["CodeInput", CodeInput],
  ["CopyField", CopyField, { value: "abc", label: "Key" }],
  ["Checkbox", Checkbox, { label: "Email", indeterminate: true }],
  [
    "ChatDock.Gate",
    ChatDockGate,
    { title: "Start", step: 1, stepCount: 2, onPrevious: nothing, onClose: nothing, children: "Step" },
    "[data-chat-dock-gate-focus]",
  ],
  ["VideoPlayer's playRef", PlayButton, {}, "[data-video-player-play]"],
  ["useMergedRefs", Merged],
])("%s: the app's ref", (_, component, props, part) => {
  it("runs the cleanup a ref function returns, once, and doesn't call the function with null", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const { node, unmount } = mount(component, ref, props, part);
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
    }, props, part);
    unmount();
    expect(seen).toEqual([node, null]);
  });

  it("sets and clears a ref object", () => {
    const ref = createRef<Field>();
    const { node, unmount } = mount(component, ref, props, part);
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

describe("Checkbox: the mixed state beside the app's ref", () => {
  it("is on the element before the ref function gets it, and follows the prop", () => {
    const container = document.createElement("div");
    const root = createRoot(container);
    const seen: boolean[] = [];
    const ref = (node: HTMLInputElement | null) => {
      if (node != null) seen.push(node.indeterminate);
    };
    const render = (indeterminate: boolean) =>
      act(() => root.render(createElement(Checkbox, { label: "All", indeterminate, ref })));
    render(true);
    expect(seen).toEqual([true]);
    render(false);
    expect(container.querySelector("input")!.indeterminate).toBe(false);
    act(() => root.unmount());
  });
});
