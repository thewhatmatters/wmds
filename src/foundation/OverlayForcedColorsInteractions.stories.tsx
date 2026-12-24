import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import { Tooltip } from "../components/atoms/Tooltip/Tooltip";
import { AlertDialog } from "../components/organisms/Dialog/AlertDialog";
import { Dialog } from "../components/organisms/Dialog/Dialog";
import { Panel } from "../components/organisms/Panel/Panel";
import { Popover } from "../components/organisms/Popover/Popover";
import { Sheet } from "../components/organisms/Sheet/Sheet";
import { inForcedColors } from "../storybook/inForcedColors";

/** Floating surfaces in forced colours (Windows high contrast) — run via `npm run test:interactions`. */
const meta = {
  title: "Internal/Interactions/Overlay forced colours",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A filled box with a 1px line that adds nothing to its size. */
async function expectEdge(surface: HTMLElement) {
  const size = () => [surface.offsetWidth, surface.offsetHeight];
  const before = size();
  expect(getComputedStyle(surface).outlineStyle).toBe("none");
  await inForcedColors(async () => {
    const style = getComputedStyle(surface);
    expect(style.outlineStyle).toBe("solid");
    expect(style.outlineWidth).toBe("1px");
    expect(style.outlineOffset).toBe("-1px");
    expect(style.outlineColor).toBe(style.color);
    // Canvas, whole: what is behind the box doesn't show through.
    expect(style.backgroundColor).toBe(getComputedStyle(document.body).backgroundColor);
    expect(size()).toEqual(before);
  });
}

export const TooltipEdge: Story = {
  name: "a tooltip is a filled box with an edge, at the same size",
  render: () => (
    <Tooltip.Provider>
      <Tooltip defaultOpen>
        <Tooltip.Trigger render={<Button>Copy link</Button>} />
        <Tooltip.Content>Copies the short link</Tooltip.Content>
      </Tooltip>
    </Tooltip.Provider>
  ),
  play: async () => {
    const tip = await waitFor(() => {
      const element = document.querySelector<HTMLElement>("[role='tooltip']");
      expect(element).toBeVisible();
      return element!;
    });
    await expectEdge(tip);
  },
};

export const SheetEdge: Story = {
  name: "a sheet, the phone form of a popover, has an edge, at the same size",
  render: () => (
    <Sheet open onOpenChange={() => {}}>
      <Sheet.Content side="bottom" title="Share your kit">
        Anyone with the link sees your live kit.
      </Sheet.Content>
    </Sheet>
  ),
  play: async () => {
    const panel = await waitFor(() => {
      const element = document.querySelector<HTMLElement>("[role='dialog'] > div");
      expect(element).toBeVisible();
      return element!;
    });
    await expectEdge(panel);
    // It fades in: faint words are no finding for the accessibility check that follows.
    const root = panel.parentElement!.parentElement!;
    await waitFor(() => expect(getComputedStyle(root).opacity).toBe("1"));
  },
};

/** The panel in an open dialog: the box with the surface, once it has faded in. */
async function dialogPanel(role: "dialog" | "alertdialog") {
  const panel = await waitFor(() => {
    const element = document.querySelector<HTMLElement>(`[role='${role}'] [data-dialog-scroll]`)?.parentElement;
    expect(element).toBeVisible();
    return element!;
  });
  await waitFor(() => {
    for (let element: HTMLElement | null = panel; element; element = element.parentElement) {
      expect(getComputedStyle(element).opacity).toBe("1");
    }
  });
  return panel;
}

export const DialogEdge: Story = {
  name: "a dialog has an edge, at the same size",
  render: () => (
    <Dialog open onOpenChange={() => {}}>
      <Dialog.Content title="Notification settings">
        <Dialog.Body>Choose where the weekly digest goes.</Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    await expectEdge(await dialogPanel("dialog"));
  },
};

export const FocusedDialogEdge: Story = {
  name: "a dialog without a title keeps its edge while the panel has the focus",
  render: () => (
    <Dialog open onOpenChange={() => {}}>
      <Dialog.Content aria-labelledby="digest" initialFocus="dialog">
        <Dialog.Body>
          <h2 id="digest">Weekly digest</h2>
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const panel = await dialogPanel("dialog");
    await waitFor(() => expect(panel).toHaveFocus());
    await expectEdge(panel);
  },
};

export const AlertDialogEdge: Story = {
  name: "an alert dialog has an edge, at the same size",
  render: () => (
    <AlertDialog
      open
      onOpenChange={() => {}}
      title="Delete this kit?"
      description="The link stops working."
      confirmLabel="Delete"
      onConfirm={() => {}}
    />
  ),
  play: async () => {
    await expectEdge(await dialogPanel("alertdialog"));
  },
};

export const PanelEdge: Story = {
  name: "a panel has an edge, at the same size",
  render: () => (
    <Panel open onOpenChange={() => {}}>
      <Panel.Content title="Threshold history">Mon, 84%</Panel.Content>
    </Panel>
  ),
  play: async () => {
    const panel = await waitFor(() => {
      const element = document.querySelector<HTMLElement>("[role='dialog']");
      expect(element).toBeVisible();
      return element!;
    });
    await expectEdge(panel);
    await waitFor(() => expect(getComputedStyle(panel.parentElement!).opacity).toBe("1"));
  },
};

function LinesDialog({ rows }: { rows: number }) {
  return (
    <Dialog open onOpenChange={() => {}}>
      <Dialog.Content title="Posts">
        <Dialog.Body>
          {Array.from({ length: rows }, (_, row) => (
            <p key={row}>Post {row + 1}</p>
          ))}
        </Dialog.Body>
        <Dialog.Footer cancel primary={{ label: "Save" }} />
      </Dialog.Content>
    </Dialog>
  );
}

/** The line under the header and the one over the footer: drawn in the text colour, or not seen. */
function scrollLines(panel: HTMLElement) {
  const line = (element: Element, side: "Bottom" | "Top") => {
    const style = getComputedStyle(element);
    expect(style[`border${side}Width`]).toBe("1px");
    return style[`border${side}Color`] === style.color;
  };
  const footer = [...panel.querySelectorAll("button")].at(-1)!.closest(".border-t")!;
  return [line(panel.querySelector("[data-dialog-header]")!, "Bottom"), line(footer, "Top")];
}

export const NoScrollLines: Story = {
  name: "a dialog that doesn't scroll has no lines over and under its body",
  render: () => <LinesDialog rows={2} />,
  play: async () => {
    const panel = await dialogPanel("dialog");
    await inForcedColors(async () => {
      expect(scrollLines(panel)).toEqual([false, false]);
    });
  },
};

export const ScrollLines: Story = {
  name: "a dialog that scrolls has the line on the side with more",
  render: () => <LinesDialog rows={80} />,
  play: async () => {
    const panel = await dialogPanel("dialog");
    await inForcedColors(async () => {
      await waitFor(() => expect(scrollLines(panel)).toEqual([false, true]));
      const body = panel.querySelector<HTMLElement>("[data-dialog-body]")!;
      body.scrollTop = body.scrollHeight;
      await waitFor(() => expect(scrollLines(panel)).toEqual([true, false]));
      body.scrollTop = 0;
    });
  },
};

export const PopoverEdge: Story = {
  name: "a popover's own border is its edge",
  render: () => (
    <Popover defaultOpen>
      <Popover.Trigger render={<Button>Share</Button>} />
      <Popover.Content title="Share your kit">Anyone with the link sees your live kit.</Popover.Content>
    </Popover>
  ),
  play: async () => {
    const panel = await waitFor(() => {
      const element = document.querySelector<HTMLElement>("[role='dialog']");
      expect(element).toBeVisible();
      return element!;
    });
    await inForcedColors(async () => {
      const style = getComputedStyle(panel);
      expect(style.borderTopWidth).toBe("1px");
      expect(style.borderTopColor).toBe(style.color);
    });
  },
};
