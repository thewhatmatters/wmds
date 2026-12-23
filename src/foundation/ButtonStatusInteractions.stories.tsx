import { useEffect, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Save } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import { Button, buttonRoles, type ButtonProps, type ButtonStatus } from "../components/atoms/Button/Button";

/**
 * A **Button** that rests without a `status` and takes one while it saves: the same element throughout, in the box it
 * rests in, whatever its label is made of.
 */
const meta = {
  title: "Internal/Interactions/Button status",
  tags: ["test", "!dev", "!autodocs"],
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

function usePhase() {
  const [phase, setPhase] = useState<ButtonStatus | undefined>();
  useEffect(() => {
    const onPhase = (event: Event) => setPhase((event as CustomEvent<ButtonStatus | null>).detail ?? undefined);
    window.addEventListener("wmds-button-phase", onPhase);
    return () => window.removeEventListener("wmds-button-phase", onPhase);
  }, []);
  return [phase, setPhase] as const;
}

const go = async (phase: ButtonStatus | null, wait = 350) => {
  window.dispatchEvent(new CustomEvent("wmds-button-phase", { detail: phase }));
  await new Promise((resolve) => setTimeout(resolve, wait));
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
            {/* Not with `wrap`: such a button may narrow past its longest word. */}
            {wrap ? null : (
              <div className="flex w-52 gap-2">
                <Button {...props} {...status} />
                <span className="shrink-0">beside a long line</span>
              </div>
            )}
            <p className="m-0">
              in text <Button {...props} {...status} />
            </p>
          </div>
        ))}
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
  name: "in a row without room, a label the app changes while it saves does not widen the button; with room it may",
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
          <Button status={phase}>{text}</Button>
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
    const [[, roomy]] = boxes("[data-roomy]");
    for (const phase of ["loading", "error", "success", null] as const) {
      await go(phase);
      expect(boxes("[data-tight]"), String(phase)).toEqual(tight);
      expect(boxes("[data-roomy]")[0][1], String(phase)).toBeGreaterThanOrEqual(roomy);
    }
    expect(canvasElement.querySelector("[data-roomy] button")).toHaveTextContent(/^Disconnect$/);
  },
};

export const LabelOfElements: Story = {
  name: "a label made of elements shows at rest with a status, and is read once",
  render: function LabelOfElementsRender() {
    const [phase] = usePhase();
    return (
      <Button status={phase ?? "idle"} statusLabels={{ loading: "Saving…" }}>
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
    expect(within(canvasElement).getByRole("button", { name: "Saving…" })).toBe(button);
    expect(button.getBoundingClientRect().width).toBeCloseTo(width, 0);
    expect(canvasElement.querySelector("[data-button-status-announcer]")).toHaveTextContent(/^Saving…$/);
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
      await go(end);
      expect(document.activeElement).toBe(button);
    }
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAccessibleDescription("Nothing has changed yet");
  },
};
