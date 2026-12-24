import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Avatar } from "../components/atoms/Avatar/Avatar";
import { Switch } from "../components/atoms/Switch/Switch";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { Input } from "../components/atoms/Input/Input";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { Select } from "../components/molecules/Select/Select";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * A list open in a full-screen form, scrolled by hand, when the window gets so short that the header and footer leave
 * the body too little room: the panel starts to scroll as one and the list keeps its place.
 */
const meta = {
  title: "Internal/Interactions/Dialog list scroll",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    viewport: { options: { small: { name: "320 × 720", styles: { width: "320px", height: "720px" }, type: "mobile" } } },
  },
  globals: { viewport: { value: "small", isRotated: false } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const countries = Array.from({ length: 60 }, (_, index) => ({ value: `c${index}`, label: `Country ${index + 1}` }));

function EditProfile() {
  const [country, setCountry] = useState("");
  const [font, setFont] = useState("c0");
  return (
    <Dialog open onOpenChange={() => undefined}>
      <Dialog.Content title="Edit profile" phone="full" initialFocus="dialog">
        <Dialog.Body>
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name="Maya Chen" size="lg" />
            <p className="m-0 min-w-0">Your photo and name come from Instagram.</p>
          </div>
          <TextArea label="About you" rows={4} defaultValue="Food in Austin." />
          <Combobox label="Country" options={countries} value={country} onValueChange={setCountry} clearable />
          <Select aria-label="Font" options={countries} value={font} onValueChange={setFont} />
          <Input label="Contact email" type="email" defaultValue="maya@example.com" />
          <Switch layout="settings" label="Show on your kit" defaultChecked />
        </Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save" }} />
      </Dialog.Content>
    </Dialog>
  );
}

/** The enter motion is over. */
const opened = (dialog: HTMLElement) =>
  waitFor(
    () => {
      for (let node: HTMLElement | null = dialog; node != null; node = node.parentElement) expect(getComputedStyle(node).opacity).toBe("1");
    },
    { timeout: 3000 },
  );

/** What `npm run check:overlay-tall-header` opens: a real wheel, which WebKit treats apart from a set `scrollTop`. */
export const Specimen: Story = {
  name: "specimen",
  render: () => <EditProfile />,
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", { name: "Edit profile" });
    await opened(dialog);
  },
};

/**
 * WebKit drops the place of a list a person scrolled when the boxes around it are made anew, so the box that holds
 * header, body and footer is the same kind of box in every mode.
 */
export const SameBoxInEveryMode: Story = {
  name: "Dialog: the box around header, body and footer stays one box when the panel starts to scroll as one",
  render: () => <EditProfile />,
  play: async () => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    const dialog = await within(document.body).findByRole("dialog", { name: "Edit profile" });
    const scroller = dialog.querySelector<HTMLElement>("[data-dialog-scroll]")!;
    await opened(dialog);
    try {
      root.style.fontSize = "200%";
      await waitFor(() => expect(scroller.dataset.dialogScroll).toBe("body"));
      const display = getComputedStyle(scroller).display;
      const field = within(dialog).getByRole("combobox", { name: "Country" });
      await userEvent.click(field);
      const list = await within(document.body).findByRole("listbox", { name: "Country" });
      const box = list.closest<HTMLElement>("[data-dropdown-panel]")!.firstElementChild as HTMLElement;
      box.dispatchEvent(new WheelEvent("wheel", { bubbles: true }));
      box.scrollTop = 300;
      await new Promise((resolve) => setTimeout(resolve, 80));
      // The window the phone keyboard leaves, on the panel: the header and footer take the room.
      scroller.parentElement!.style.maxHeight = "340px";
      await waitFor(() => expect(scroller.dataset.dialogScroll).toBe("panel"));
      expect(getComputedStyle(scroller).display).toBe(display);
      await new Promise((resolve) => setTimeout(resolve, 80));
      expect(box.scrollTop).toBe(300);
      expect(document.activeElement).toBe(field);
      scroller.parentElement!.style.maxHeight = "";
      await waitFor(() => expect(scroller.dataset.dialogScroll).toBe("body"));
      expect(box.scrollTop).toBe(300);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(document.querySelector("[role=listbox]")).toBeNull());
    } finally {
      root.style.fontSize = before;
    }
  },
};
