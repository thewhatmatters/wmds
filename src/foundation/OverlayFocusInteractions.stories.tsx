import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Checkbox } from "../components/atoms/Checkbox/Checkbox";
import { Input } from "../components/atoms/Input/Input";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { CopyField } from "../components/molecules/CopyField/CopyField";
import { Search } from "../components/molecules/Search/Search";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Sheet } from "../components/organisms/Sheet/Sheet";

interface FixtureProps {
  kind: "dialog" | "sheet";
}

function Fixture({ kind }: FixtureProps) {
  const [open, setOpen] = useState(true);
  const fields = (
    <>
      {["Reel", "Story", "Post"].map((name) => (
        <div key={name} className="flex flex-col gap-5">
          <Input label={`${name}, plain`} defaultValue="Some words" />
          <Input label={`${name}, amount`} prefix="$" suffix="/day" defaultValue="250" />
          <TextArea label={`${name}, note`} defaultValue="Two lines of words that are long enough to wrap." />
        </div>
      ))}
      <Input label="With a message" prefix="$" status="error" message="Enter an amount." />
      <TextArea label="Note with a message" status="error" message="Write a note." />
      <Combobox label="City" options={[{ value: "a", label: "Austin" }]} />
      <Search label="Email" actionLabel="Go" />
      <CopyField label="Key" value="abc-123" />
      <Checkbox label="Send a copy" />
      <Button role="secondary">Add a rate</Button>
      <Input label="Last amount" prefix="$" />
    </>
  );
  return kind === "dialog" ? (
    <Dialog open={open} onOpenChange={setOpen}>
      <Dialog.Content title="Rates" phone="full">
        <Dialog.Body>{fields}</Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save", onClick: () => setOpen(false) }} />
      </Dialog.Content>
    </Dialog>
  ) : (
    <Sheet open={open} onOpenChange={setOpen}>
      <Sheet.Content side="bottom" title="Rates" footer={<Button>Save</Button>}>
        <div className="flex flex-col gap-5">{fields}</div>
      </Sheet.Content>
    </Sheet>
  );
}

/**
 * What takes keyboard focus in a **Dialog** or **Sheet** is whole between the header and the footer.
 * Both browsers: `npm run check:overlay-focus`.
 */
const meta = {
  title: "Internal/Interactions/Overlay focus",
  component: Fixture,
  tags: ["test", "!dev", "!autodocs"],
  args: { kind: "dialog" },
  parameters: {
    docs: { disable: true },
    wmdsLayout: "padded",
    viewport: { options: { small: { name: "320 × 640", styles: { width: "320px", height: "640px" }, type: "mobile" } } },
  },
} satisfies Meta<typeof Fixture>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Specimen: Story = {
  name: "form with every field",
  // The accessibility pass reads the colours once the overlay has faded in.
  play: () => new Promise((resolve) => window.setTimeout(resolve, 600)),
};

/** Each field from the first to the last and back: its pill, not only its line of text, is between the header and the footer. */
const whole = (kind: FixtureProps["kind"]): Story => ({
  name: `${kind} at 320 and 200% text: a field that takes focus is whole above the footer`,
  args: { kind },
  globals: { viewport: { value: "small", isRotated: false } },
  play: async () => {
    const root = document.documentElement;
    root.style.fontSize = "200%";
    try {
      const panel = within(await within(document.body).findByRole("dialog"));
      const body = document.querySelector<HTMLElement>("[data-dialog-body], [data-sheet-body]")!;
      await waitFor(() => expect(body.scrollHeight).toBeGreaterThan(body.clientHeight));
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      const labels = ["Reel, plain", "Reel, amount", "Reel, note", "Story, amount", "Story, note", "With a message", "Note with a message", "Last amount"];
      const cut: string[] = [];
      for (const label of [...labels, ...labels.toReversed()]) {
        const field = panel.getByLabelText(label);
        field.focus();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const pill = (field.closest("[data-field-shell]") ?? field).getBoundingClientRect();
        const room = body.getBoundingClientRect();
        if (pill.top < room.top || pill.bottom > room.bottom) cut.push(`${label}: ${Math.round(room.top - pill.top)} over, ${Math.round(pill.bottom - room.bottom)} under`);
      }
      expect(cut).toEqual([]);
    } finally {
      root.style.fontSize = "";
    }
  },
});
export const DialogFieldsWhole: Story = whole("dialog");
export const SheetFieldsWhole: Story = whole("sheet");
