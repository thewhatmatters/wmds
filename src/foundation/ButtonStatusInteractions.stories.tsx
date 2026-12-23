import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Save } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Button, buttonRoles, type ButtonProps, type ButtonStatus } from "../components/atoms/Button/Button";
import { phaseBus } from "./phaseBus";

const bus = phaseBus<ButtonStatus | null>("wmds-button-phase", null);
const { send } = bus;
const usePhase = () => {
  const [phase, setPhase] = bus.usePhase();
  return [phase ?? undefined, setPhase] as const;
};

/**
 * A **Button** that rests without a `status` and takes one while it saves: the same element throughout, in the box it
 * rests in, whatever its label is made of.
 */
const meta = {
  title: "Internal/Interactions/Button status",
  tags: ["test", "!dev", "!autodocs"],
  beforeEach: bus.reset,
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const labels: Record<string, ReactNode> = {
  text: "Save your new rates",
  parts: ["Save ", 12, " rates"],
  elements: (
    <>
      <span className="hidden">Save</span>
      <span>
        Save <em>all</em> rates
      </span>
    </>
  ),
  block: (
    <span className="block">
      Save rates
      <br />
      and close
    </span>
  ),
};

/** Shorter than every label, so only the resting label sizes the button. */
const short = { loading: "…", success: "·", error: "!" };

/** The fill a role token gives, as the browser computes it. */
const fillOf = (token: string) => {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;background-color:var(${token})`;
  document.body.append(probe);
  const fill = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return fill;
};

/** Every button with a status is drawn in `shown`: filled green, filled red, or busy with a spinner. */
const isPainted = async (shown: ButtonStatus | null) => {
  const fill = shown === "success" ? fillOf("--color-success") : shown === "error" ? fillOf("--color-error") : null;
  await waitFor(
    () => {
      const nodes = [...document.querySelectorAll<HTMLElement>("button[data-status]")];
      if (shown != null) expect(nodes.length).toBeGreaterThan(0);
      for (const node of nodes) {
        expect(node.dataset.status).toBe(shown ?? "idle");
        if (fill != null) expect(getComputedStyle(node).backgroundColor, shown!).toBe(fill);
        if (shown === "loading") {
          expect(node).toHaveAttribute("aria-busy", "true");
          expect(node.querySelector("svg")).not.toBeNull();
        }
      }
    },
    { timeout: 5000 },
  );
};

/** Sends a status and waits until it is painted, so no test passes on a button that stands still. */
const go = async (phase: ButtonStatus | null, wait = 350, shown = phase) => {
  send(phase);
  await new Promise((resolve) => setTimeout(resolve, wait));
  await isPainted(shown);
};

const variants = [undefined, <Save key="icon" />].flatMap((icon) =>
  Object.values(labels).map((children): ButtonProps => ({ icon, children })),
);

/** Every icon and kind of label, wide, narrow and in a row. One story a size, so the page stays quick to lay out. */
const keepsItsBox = (size: NonNullable<ButtonProps["size"]>, wrap: boolean): Story => ({
  name: `the resting box in every status: ${size}${wrap ? ", wrap" : ""}`,
  render: function KeepsItsBoxRender() {
    const [phase] = usePhase();
    const status = { size, wrap, status: phase, statusLabels: short };
    return (
      <div className="flex w-[1100px] flex-col gap-4">
        {variants.map((props, index) => (
          <div key={index} className="flex items-start gap-4">
            <Button {...props} {...status} />
            <div className="w-28">
              <Button {...props} {...status} className="w-full" />
            </div>
            <div className="flex w-52 gap-2">
              <Button {...props} {...status} />
              <span className="shrink-0">beside a long line</span>
            </div>
            <p className="m-0">
              in text <Button {...props} {...status} />
            </p>
          </div>
        ))}
        <div className="flex gap-4">
          <Button {...status} count={3}>
            Save rates
          </Button>
          <Button {...status} endIcon={<Save />}>
            Save rates
          </Button>
          <Button {...status} endIcon={<Save />} endIconAppearance="plain">
            Save rates
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {buttonRoles.map((role) => (
            <div key={role} className={role.startsWith("inverse") ? "bg-brand p-2" : "p-2"}>
              <Button role={role} {...status}>
                Save rates
              </Button>
            </div>
          ))}
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const buttons = [...canvasElement.querySelectorAll("button")];
    const boxes = () =>
      buttons.map((node) => {
        const box = node.getBoundingClientRect();
        return [box.left, box.top, box.width, box.height].map((value) => Math.round(value * 10) / 10);
      });
    const rest = boxes();
    for (const phase of ["loading", "error", "success", "idle", null] as const) {
      await go(phase);
      expect([...canvasElement.querySelectorAll("button")].every((node, index) => node === buttons[index])).toBe(true);
      const now = boxes();
      const moved = now.flatMap((box, index) =>
        box.some((value, part) => Math.abs(value - rest[index][part]) > 0.2) ? [`${phase} #${index} ${rest[index]} → ${box}`] : [],
      );
      expect(moved).toEqual([]);
    }
  },
});

export const KeepsItsBoxXs: Story = keepsItsBox("xs", false);
export const KeepsItsBoxXsWrap: Story = keepsItsBox("xs", true);
export const KeepsItsBoxSm: Story = keepsItsBox("sm", false);
export const KeepsItsBoxSmWrap: Story = keepsItsBox("sm", true);
export const KeepsItsBoxMd: Story = keepsItsBox("md", false);
export const KeepsItsBoxMdWrap: Story = keepsItsBox("md", true);
export const KeepsItsBoxLg: Story = keepsItsBox("lg", false);
export const KeepsItsBoxLgWrap: Story = keepsItsBox("lg", true);

export const ChangedLabel: Story = {
  name: "a label the app changes while it saves never widens the button, in a tight row or with room",
  render: function ChangedLabelRender() {
    const [phase] = usePhase();
    const text = phase === "loading" ? "Disconnecting…" : "Disconnect";
    const statusLabels = { success: "Disconnected", error: "Not disconnected" };
    return (
      <div className="flex flex-col gap-4">
        {(["rests", "always"] as const).flatMap((kind) =>
          [false, true].map((wrap) => (
            <div key={`${kind}-${wrap}`} data-tight="" className="flex w-60 gap-2">
              <Button role="secondary" wrap={wrap} className="flex-1">
                Keep connected
              </Button>
              <Button status={kind === "always" ? (phase ?? "idle") : phase} statusLabels={statusLabels} wrap={wrap} className="flex-1">
                {text}
              </Button>
            </div>
          )),
        )}
        <div data-roomy="">
          <Button status={phase} statusLabels={{ loading: "Disconnecting…" }}>
            {text}
          </Button>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const boxes = (where: string) =>
      [...canvasElement.querySelectorAll(`${where} button`)].map((node) => {
        const box = node.getBoundingClientRect();
        return [box.left, box.width].map((value) => Math.round(value));
      });
    const tight = boxes("[data-tight]");
    const roomy = boxes("[data-roomy]");
    for (const phase of ["loading", "error", "success", null] as const) {
      await go(phase);
      expect(boxes("[data-tight]"), String(phase)).toEqual(tight);
      expect(boxes("[data-roomy]"), String(phase)).toEqual(roomy);
    }
    expect(canvasElement.querySelector("[data-roomy] button")).toHaveTextContent(/^Disconnect$/);
    // The accessibility check after the story reads colours: let the last fade end.
    await new Promise((resolve) => setTimeout(resolve, 800));
  },
};

export const LabelOfElements: Story = {
  name: "a label made of elements shows at rest with a status, and is read once",
  render: function LabelOfElementsRender() {
    const [phase] = usePhase();
    return (
      <Button status={phase ?? "idle"} statusLabels={{ loading: "Creating…" }}>
        <span className="hidden">Save</span>
        <span>Create link</span>
      </Button>
    );
  },
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const button = within(canvasElement).getByRole("button", { name: "Create link" });
    const width = button.getBoundingClientRect().width;
    await go("loading");
    expect(within(canvasElement).getByRole("button", { name: "Creating…" })).toBe(button);
    expect(button.getBoundingClientRect().width).toBeCloseTo(width, 0);
    expect(canvasElement.querySelector("[data-button-status-announcer]")).toHaveTextContent(/^Creating…$/);
    await go("idle");
    expect(within(canvasElement).getByRole("button", { name: "Create link" })).toBe(button);
  },
};

export const FocusStays: Story = {
  name: "Enter: the focus stays while saving, after a failure, after success and when the button is then disabled",
  render: function FocusStaysRender() {
    const [phase, setPhase] = usePhase();
    const [presses, setPresses] = useState(0);
    return (
      <Button
        status={phase === "success" ? undefined : phase}
        statusLabels={{ loading: "Saving…", error: "Not saved" }}
        disabled={phase === "loading" || phase === "success"}
        disabledReason="Nothing has changed yet"
        data-presses={presses}
        onClick={() => {
          setPresses((count) => count + 1);
          setPhase("loading");
        }}
      >
        Save
      </Button>
    );
  },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button");
    button.focus();
    for (const end of ["error", null, "success"] as const) {
      await userEvent.keyboard("{Enter}");
      await go("loading");
      // `disabled` while it saves, as many apps pass it: a second press does nothing, and the focus is not lost.
      const presses = button.dataset.presses;
      await userEvent.keyboard("{Enter}");
      expect(button.dataset.presses).toBe(presses);
      expect(document.activeElement).toBe(button);
      // On success the button takes its status away.
      await go(end, 350, end === "success" ? null : end);
      expect(document.activeElement).toBe(button);
    }
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAccessibleDescription("Nothing has changed yet");
  },
};

const waiting: Array<{ rest: string; loading: string; error: string; success: string; pending?: string }> = [
  { rest: "Save", loading: "Saving…", error: "Not saved", success: "Saved" },
  { rest: "Disconnect", loading: "Disconnecting…", error: "Not disconnected", success: "Disconnected", pending: "Disconnecting…" },
  { rest: "Create and copy link", loading: "Creating…", error: "Try again", success: "Copied" },
];

/**
 * Given a status only while it waits: the button keeps its box and its neighbours theirs, the words show where they fit
 * beside the glyph and the glyph is alone where they don't, and the words are its name and are announced either way.
 */
const waits = (width: 320 | 390 | 640 | 1440): Story => ({
  name: `a status only while it waits, ${width}: no button moves, 100% and 200% text`,
  globals: { viewport: { value: "waits", isRotated: false } },
  parameters: { viewport: { options: { waits: { name: String(width), styles: { width: `${width}px`, height: "844px" }, type: "mobile" as const } } } },
  render: function WaitsRender() {
    const [phase] = usePhase();
    return (
      <div className="flex flex-col items-start gap-4">
        {waiting.flatMap(({ rest, pending, ...statusLabels }) =>
          [undefined, <Save key="icon" />].flatMap((icon, withIcon) =>
            [false, true].map((wrap) => (
              <div key={`${rest}-${withIcon}-${wrap}`} data-row="" className="flex max-w-full gap-2">
                <Button role="secondary" wrap={wrap}>
                  Cancel
                </Button>
                <Button data-waits="" icon={icon} wrap={wrap} status={phase} statusLabels={statusLabels}>
                  {phase === "loading" && pending != null ? pending : rest}
                </Button>
              </div>
            )),
          ),
        )}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const root = document.documentElement;
    const before = root.style.fontSize;
    const rows = [...canvasElement.querySelectorAll<HTMLElement>("[data-row]")];
    const boxes = () =>
      [...canvasElement.querySelectorAll("button")].map((node) => {
        const box = node.getBoundingClientRect();
        return [box.left, box.top, box.width, box.height].map((value) => Math.round(value * 10) / 10);
      });
    const words = document.createElement("span");
    words.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:500 14px var(--font-sans)";
    let [shown, alone] = [0, 0];
    try {
      for (const text of [1, 2]) {
        root.style.fontSize = `${text * 100}%`;
        await go(null);
        const rest = boxes();
        for (const phase of ["loading", "error", "success"] as const) {
          await go(phase, 600);
          // A busy machine draws the new status later than that.
          await waitFor(() => expect(within(rows[0]).getByRole("button", { name: waiting[0][phase] })).toBeInTheDocument(), { timeout: 5000 });
          const moved = boxes().flatMap((box, index) => (String(box) === String(rest[index]) ? [] : [`#${index} ${rest[index]} → ${box}`]));
          expect(moved, `${text * 100}%, ${phase}`).toEqual([]);
          rows.forEach((row, index) => {
            const label = waiting[Math.floor(index / 4)][phase];
            const button = row.querySelector<HTMLElement>("[data-waits]")!;
            const step = `${text * 100}%, ${phase}, #${index} ${label}`;
            expect(within(row).getByRole("button", { name: label }), step).toBe(button);
            expect(row.querySelector("[role=status]"), step).toHaveTextContent(label);
            const [box, glyph] = [button, button.querySelector("[data-button-status-copy=idle] ~ span svg")!].map((node) => node.getBoundingClientRect());
            const drawn = [...button.querySelectorAll("span")].find((node) => node.childElementCount === 0 && node.textContent === label)!;
            const style = getComputedStyle(button);
            words.style.fontSize = getComputedStyle(drawn).fontSize;
            words.style.fontFamily = getComputedStyle(drawn).fontFamily;
            words.textContent = label;
            button.after(words);
            const room = box.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            const needs = words.getBoundingClientRect().width + 24 * text;
            words.remove();
            const word = drawn.getBoundingClientRect();
            const beside = Math.abs(word.top + word.height / 2 - glyph.top - glyph.height / 2) < 4 * text;
            // 2px either way: the line is 1px wider than its cell, and text widths round.
            if (needs < room - 1) expect(beside, `${step}: fits, so it shows`).toBe(true);
            if (needs > room + 2) expect(beside, `${step}: does not fit`).toBe(false);
            if (beside) {
              shown += 1;
              expect(word.right, step).toBeLessThanOrEqual(box.right);
            } else {
              alone += 1;
              expect(Math.abs(glyph.left + glyph.width / 2 - box.left - box.width / 2), `${step}: centred`).toBeLessThan(1.5);
            }
          });
        }
      }
      expect(Math.min(shown, alone)).toBeGreaterThan(0);
    } finally {
      root.style.fontSize = before;
    }
  },
});

export const Waits320: Story = waits(320);
export const Waits390: Story = waits(390);
export const Waits640: Story = waits(640);
export const Waits1440: Story = waits(1440);

type Edge = "border" | "shadow" | "none";

/** On success and error a border keeps its width and is not drawn: around a filled pill it would read as selected. */
const undrawn = (border: string) => (border === "none" ? border : "1px solid rgba(0, 0, 0, 0)");

/** Its border and shadow, as drawn. */
const edgeOf = (node: Element) => {
  const { borderTopWidth, borderTopStyle, borderTopColor, boxShadow } = getComputedStyle(node);
  const width = parseFloat(borderTopWidth);
  return { border: width > 0 ? `${borderTopWidth} ${borderTopStyle} ${borderTopColor}` : "none", width, boxShadow };
};

const edgeAndBox = (node: Element) => {
  const box = node.getBoundingClientRect();
  const { border, boxShadow } = edgeOf(node);
  return { border, boxShadow, box: [box.left, box.top, box.width, box.height].map((value) => Math.round(value * 10) / 10).join(" ") };
};

/** Has a status only while it waits, and always; hugging, filling its row, and beside another button. */
const keepsItsEdge = (role: NonNullable<ButtonProps["role"]>, edge: Edge, emphasis?: ButtonProps["emphasis"]): Story => ({
  name: `${edge === "border" ? "the border stays while it waits, and keeps its width alone on success and error" : "the edge is the same in every status"}: ${role}${emphasis ? `, ${emphasis}` : ""}`,
  render: function KeepsItsEdgeRender() {
    const [phase] = usePhase();
    const props = { role, emphasis, statusLabels: { loading: "Saving…", success: "Saved", error: "Not saved" } };
    return (
      <div className={role.startsWith("inverse") ? "bg-brand p-4" : "p-4"}>
        <div data-plain="" className="mb-4">
          <Button role={role} emphasis={emphasis}>
            Save changes
          </Button>
        </div>
        {[phase, phase ?? "idle"].map((status, index) => (
          <div key={index} data-edge="" className="mb-4 flex flex-wrap gap-2">
            <Button {...props} status={status}>
              Save changes
            </Button>
            <Button {...props} status={status} size="sm" icon={<Save />}>
              Save
            </Button>
            <Button {...props} status={status} wrap className="w-full">
              Save changes
            </Button>
          </div>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const plain = edgeOf(canvasElement.querySelector("[data-plain] button")!);
    expect(plain.width).toBe(edge === "border" ? 1 : 0);
    const buttons = [...canvasElement.querySelectorAll("[data-edge] button")];
    const rest = buttons.map(edgeAndBox);
    for (const { border, boxShadow } of rest) expect({ border, boxShadow }).toEqual({ border: plain.border, boxShadow: plain.boxShadow });
    if (edge === "shadow") expect(plain.boxShadow).toMatch(/0px 0px 0px 1px/);
    for (const phase of ["loading", "error", "success"] as const) {
      await go(phase);
      const filled = phase !== "loading";
      const expected = rest.map((at) => ({ ...at, border: filled ? undrawn(at.border) : at.border }));
      // A role with no shadow edge has a highlight inside its top on success, which is no edge.
      const inside = edge !== "shadow" && phase === "success";
      await waitFor(
        () => expect(buttons.map((node, index) => ({ ...edgeAndBox(node), ...(inside ? { boxShadow: rest[index].boxShadow } : null) })), phase).toEqual(expected),
        { timeout: 3000 },
      );
      if (edge !== "shadow") for (const node of buttons) expect(edgeOf(node).boxShadow).not.toMatch(/0px 0px 0px 1px/);
    }
    // The accessibility check after the story reads colours: let the last fade end.
    await new Promise((resolve) => setTimeout(resolve, 800));
  },
});

export const EdgePrimary: Story = keepsItsEdge("primary", "none");
export const EdgeSecondary: Story = keepsItsEdge("secondary", "shadow");
export const EdgeGhost: Story = keepsItsEdge("ghost", "none");
export const EdgeDestructive: Story = keepsItsEdge("destructive", "none");
export const EdgeInverse: Story = keepsItsEdge("inverse", "shadow");
export const EdgeOutline: Story = keepsItsEdge("outline", "border");
export const EdgeOutlineQuiet: Story = keepsItsEdge("outline", "border", "quiet");
export const EdgeInverseOutline: Story = keepsItsEdge("inverse-outline", "border");

export const EdgeInDialog: Story = {
  name: "in a dialog's footer: the shadow edge stays, the border is not drawn on success and error",
  render: function EdgeInDialogRender() {
    const [phase] = usePhase();
    return (
      <Dialog open onOpenChange={() => undefined}>
        <Dialog.Content title="Connect an account">
          <Dialog.Body>Choose what to do.</Dialog.Body>
          <Dialog.Footer>
            <Button role="outline" status={phase} statusLabels={{ loading: "Disconnecting…", success: "Disconnected", error: "Try again" }}>
              Disconnect
            </Button>
            <Button role="secondary" status={phase} statusLabels={{ loading: "Connecting…", success: "Connected", error: "Try again" }}>
              Connect account
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>
    );
  },
  play: async () => {
    await document.fonts.ready;
    const dialog = await within(document.body).findByRole("dialog");
    await new Promise((resolve) => setTimeout(resolve, 600));
    const buttons = ["Disconnect", "Connect account"].map((name) => within(dialog).getByRole("button", { name }));
    const rest = buttons.map(edgeAndBox);
    expect(edgeOf(buttons[0]).width).toBe(1);
    expect(edgeOf(buttons[1]).boxShadow).toMatch(/0px 0px 0px 1px/);
    for (const phase of ["loading", "error", "success"] as const) {
      await go(phase);
      const expected = rest.map((at) => ({ ...at, border: phase === "loading" ? at.border : undrawn(at.border) }));
      await waitFor(() => expect(buttons.map((node, index) => ({ ...edgeAndBox(node), ...(phase === "success" && index === 0 ? { boxShadow: rest[0].boxShadow } : null) })), phase).toEqual(expected), { timeout: 3000 });
    }
    await new Promise((resolve) => setTimeout(resolve, 800));
  },
};
