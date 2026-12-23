import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Input } from "../components/atoms/Input/Input";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";

/**
 * While the primary of **Dialog.Footer** (or an **AlertDialog**'s confirm) has `status="loading"`, nothing closes the
 * dialog: Cancel, the close, Escape and the scrim. When it ends all of them work again.
 */
const meta = {
  title: "Internal/Interactions/Dialog saving",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** `null`: saved, failed or stopped. The footer's primary knows only `loading`. */
type Phase = "loading" | null;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const go = async (phase: Phase) => {
  window.dispatchEvent(new CustomEvent("wmds-saving-phase", { detail: phase }));
  await pause(350);
};

function usePhase() {
  const [phase, setPhase] = useState<Phase>(null);
  useEffect(() => {
    const onPhase = (event: Event) => setPhase((event as CustomEvent<Phase>).detail);
    window.addEventListener("wmds-saving-phase", onPhase);
    return () => window.removeEventListener("wmds-saving-phase", onPhase);
  }, []);
  return [phase, setPhase] as const;
}

function Rename({ unsaved = false, disabled = false, nested = false }: { unsaved?: boolean; disabled?: boolean; nested?: boolean }) {
  const [phase, setPhase] = usePhase();
  const [open, setOpen] = useState(true);
  const [inner, setInner] = useState(false);
  const [cancels, setCancels] = useState(0);
  return (
    <>
      <p data-testid="open">{String(open)}</p>
      <p data-testid="inner">{String(inner)}</p>
      <p data-testid="cancels">{cancels}</p>
      <Dialog open={open} onOpenChange={setOpen} unsaved={unsaved}>
        <Dialog.Content size="sm" title="Rename pitch">
          <Dialog.Body>
            <Input label="Pitch name" defaultValue="Winter menu" />
            {nested ? <Button onClick={() => setInner(true)}>Tags</Button> : null}
            {nested ? (
              <Dialog open={inner} onOpenChange={setInner}>
                <Dialog.Content size="sm" title="Add a tag">
                  <Dialog.Body>
                    <Input label="Tag" />
                  </Dialog.Body>
                  <Dialog.Footer cancel primary={{ label: "Add", onClick: () => undefined }} />
                </Dialog.Content>
              </Dialog>
            ) : null}
          </Dialog.Body>
          <Dialog.Footer
            cancel={{ onClick: () => setCancels((count) => count + 1) }}
            primary={{ label: "Save", disabled, status: phase ?? undefined, onClick: () => setPhase("loading") }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

const portal = () => within(document.body);
const dialog = (name = "Rename pitch") => portal().getByRole("dialog", { name });
const part = (name: string, of = dialog()) => within(of).getByRole("button", { name });

async function settled(node: () => HTMLElement = dialog) {
  await waitFor(() => expect(getComputedStyle(node()).opacity).toBe("1"), { timeout: 3000 });
  await pause(250);
}

function pressScrim(of: HTMLElement) {
  const box = of.querySelector("[data-dialog-size], [data-close-strip], [data-variant]")?.getBoundingClientRect() ?? of.getBoundingClientRect();
  const target = document.elementFromPoint(4, Math.max(4, box.top + 10))!;
  target.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
}

/** Every way out, pressed: none opens a question, none closes the dialog. */
async function nothingCloses(open: HTMLElement) {
  const save = part("Saving…");
  for (const name of ["Cancel", "Close"]) {
    expect(part(name)).toHaveAttribute("aria-disabled", "true");
    expect(part(name)).not.toHaveAttribute("disabled");
    part(name).click();
  }
  save.focus();
  await userEvent.keyboard("{Escape}");
  pressScrim(dialog());
  // The keyboard reaches Cancel, and Enter on it does nothing.
  part("Cancel").focus();
  expect(part("Cancel")).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  save.focus();
  await pause(150);
  expect(open).toHaveTextContent("true");
  expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument();
}

const places = () =>
  [...dialog().querySelectorAll("button")].map((node) => {
    const box = node.getBoundingClientRect();
    return [box.left, box.top, box.width, box.height].map((value) => Math.round(value * 10) / 10);
  });

const ends = (unsaved: boolean): Story => ({
  name: `${unsaved ? "unsaved" : "no changes"}: nothing closes it while it saves; when the status is gone everything works again, focus on the primary`,
  render: () => <Rename unsaved={unsaved} />,
  play: async ({ canvas }) => {
    await settled();
    const rest = places();
    const save = part("Save");
    save.focus();
    await userEvent.keyboard("{Enter}");
    await pause(350);
    expect(places()).toEqual(rest);
    expect(save).toHaveFocus();
    await nothingCloses(canvas.getByTestId("open"));
    expect(canvas.getByTestId("cancels")).toHaveTextContent("0");
    await go(null);
    expect(save).toHaveFocus();
    expect(save.isConnected).toBe(true);
    for (const name of ["Cancel", "Close"]) expect(part(name)).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Escape}");
    if (unsaved) {
      const question = await portal().findByRole("alertdialog", { name: "Discard changes?" });
      await userEvent.click(within(question).getByRole("button", { name: "Discard" }));
    }
    await waitFor(() => expect(canvas.getByTestId("open")).toHaveTextContent("false"));
    await pause(800);
  },
});

export const SavesUnchanged: Story = ends(false);
export const SavesUnsaved: Story = ends(true);

export const OpenQuestion: Story = {
  name: "a \"Discard changes?\" that is open when the save starts goes away and can't discard",
  render: () => <Rename unsaved />,
  play: async ({ canvas }) => {
    await settled();
    part("Save").focus();
    await userEvent.keyboard("{Escape}");
    const question = await portal().findByRole("alertdialog", { name: "Discard changes?" });
    const discard = within(question).getByRole("button", { name: "Discard" });
    await pause(250);
    window.dispatchEvent(new CustomEvent("wmds-saving-phase", { detail: "loading" }));
    // While it fades too.
    await waitFor(() => expect(part("Saving…")).toBeInTheDocument());
    discard.click();
    await waitFor(() => expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(canvas.getByTestId("open")).toHaveTextContent("true");
    expect(dialog().contains(document.activeElement)).toBe(true);
    await nothingCloses(canvas.getByTestId("open"));
    // It does not come back by itself.
    await go(null);
    expect(portal().queryByRole("alertdialog")).not.toBeInTheDocument();
    await userEvent.click(part("Cancel"));
    await portal().findByRole("alertdialog", { name: "Discard changes?" });
    await pause(800);
  },
};

export const NestedDialog: Story = {
  name: "nested: the dialog that saves is held, the one over it closes as usual",
  render: () => <Rename nested />,
  play: async ({ canvas }) => {
    await settled();
    await userEvent.click(part("Tags"));
    await waitFor(() => expect(dialog("Add a tag")).toBeInTheDocument());
    await settled(() => dialog("Add a tag"));
    await go("loading");
    expect(part("Cancel", dialog("Add a tag"))).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByTestId("inner")).toHaveTextContent("false"));
    await waitFor(() => expect(portal().queryByRole("dialog", { name: "Add a tag" })).not.toBeInTheDocument());
    expect(canvas.getByTestId("open")).toHaveTextContent("true");
    await nothingCloses(canvas.getByTestId("open"));
    await go(null);
    await userEvent.click(part("Cancel"));
    await waitFor(() => expect(canvas.getByTestId("open")).toHaveTextContent("false"));
    await pause(800);
  },
};

export const DisabledAlone: Story = {
  name: "disabled without a status: Cancel, the close and Escape work",
  render: () => <Rename disabled />,
  play: async ({ canvas }) => {
    await settled();
    for (const name of ["Cancel", "Close"]) expect(part(name)).not.toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByTestId("open")).toHaveTextContent("false"));
    await pause(800);
  },
};

export const ConfirmDialog: Story = {
  name: "AlertDialog: Escape, Cancel, the close and the scrim do nothing while the confirm runs; when it ends Escape closes",
  render: function ConfirmDialogRender() {
    const [phase, setPhase] = usePhase();
    const [open, setOpen] = useState(true);
    return (
      <>
        <p data-testid="open">{String(open)}</p>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete version?"
          confirmLabel="Delete version"
          confirmLoadingLabel="Deleting…"
          confirmStatus={phase ?? undefined}
          dismissOnBackdrop
          showClose
          onConfirm={() => setPhase("loading")}
        />
      </>
    );
  },
  play: async ({ canvas }) => {
    const alert = () => portal().getByRole("alertdialog", { name: "Delete version?" });
    await settled(alert);
    await userEvent.click(part("Delete version", alert()));
    await pause(350);
    for (const name of ["Cancel", "Close"]) {
      expect(part(name, alert())).toHaveAttribute("aria-disabled", "true");
      part(name, alert()).click();
    }
    await userEvent.keyboard("{Escape}");
    pressScrim(alert());
    await pause(150);
    expect(canvas.getByTestId("open")).toHaveTextContent("true");
    await go(null);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.getByTestId("open")).toHaveTextContent("false"));
    await pause(800);
  },
};
