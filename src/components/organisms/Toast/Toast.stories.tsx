import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { expect, waitFor } from "storybook/test";
import {
  storyCopySource,
  storyMetaDocsDefaults,
  withStoryCopySource,
} from "../../../lib/storyCopySource";
import { Button } from "../../atoms/Button/Button";
import { Switch } from "../../atoms/Switch/Switch";
import { Card } from "../../molecules/Card/Card";
import { Dialog } from "../Dialog/Dialog";
import { Popover } from "../Popover/Popover";
import { Toast, Toaster, toast, type ToastOptions } from "./Toast";
import { toastPositions, type ToastPosition } from "./toastStyles";

const meta = {
  title: "Components/Toast",
  component: Toast,
  excludeStories: ["EditingBar"],
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  args: {
    position: "bottom-right",
    maxVisible: 5,
  },
  argTypes: {
    position: {
      control: "select",
      options: toastPositions,
    },
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

Temporary layered notification stack with optional semantic tone, description, action, and dismiss control. The newest toast stays fully visible while older surfaces offset and scale behind it. Mount one **Toaster** near the app root, then call **toast.add()** from event handlers.

| Pattern | Contract |
|---------|----------|
| **Status** | \`tone="success" | "info" | "warning" | "error"\` — icon via **Badge iconOnly** |
| **Action** | \`action={{ label, onClick, dismiss? }}\` — composed **Button** |
| **Placement** | Six \`position\` values: top/bottom × left/center/right |
| **Above an element** | \`above={bar}\` — centred, 12px over a bar, an open **Popover** or a **Sheet**; \`null\` holds the toast until there is a place |
| **Pill** | \`shape="pill"\` — as wide as its words, 48px high |
| **Shape per toast** | \`toast.add({ shape: "card" })\` wins over the **Toaster**'s \`shape\`: a message with a second line in the place the pills use |
| **Not waiting** | \`toast.add({ wait: false })\` — with \`above\` and no place there (a dialog that stays open after the press), the toast shows at once at \`position\`, and comes back above the element for the time it has left when the dialog closes. The others wait |
| **Progress** | \`tone="loading"\` with \`duration: null\`, then \`toast.update(id, …)\` or \`toast.add\` with the same \`id\` |
| **Focus** | \`toast.focus(id)\` moves focus to the action; \`returnFocus\` names where it goes after |
| **Persistent** | \`duration: null\`; otherwise default auto-dismiss is 5000ms. The time stops under the pointer and while focus is inside, then starts again in full |

## Anatomy

- **Toaster** — one fixed portal viewport: a \`section\` region landmark (named by \`aria-label\`, default "Notifications") around the list; placement and maximum visible layered deck
- **Toast item** — live-region shell with title and optional description
- **Status** — semantic **Badge iconOnly**
- **Action** — **Button** \`size="xs"\`
- **Dismiss** — **IconButton** \`size="xs"\`

## Best practices

- **Do** use concise, outcome-led titles.
- **Do** provide an action only when it is immediately useful, such as Undo or View.
- **Do** use \`error\` only for failures requiring attention; it announces assertively.
- **Do** keep one \`id\` for messages that replace each other. Which message may replace which is the app's rule: \`onClose\` says when the toast has gone, so the next one can follow (**Pattern — editing bar**).
- **Do** call \`toast.focus(id)\` when the press that raised the toast removes its own button. Otherwise leave focus where it is.
- **Do** give \`announcement\` when the words need their place to make sense: "Featured posts moved, 1 of 4".
- **Do** set \`wait: false\` only on the confirmation of a press inside a dialog that stays open, such as copying a link. The dialog keeps Tab inside, so don't put an action there that people need.
- **Don't** use Toast for blocking confirmation — use **AlertDialog**.
- **Don't** mount multiple Toasters for one application shell.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

function ToastDemo({
  position,
  maxVisible,
}: {
  position: ToastPosition;
  maxVisible: number;
}) {
  useEffect(() => () => toast.dismiss(), []);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button
        role="secondary"
        onClick={() =>
          toast.add({
            title: "Changes saved",
            description: "Your PitchKit has been updated.",
            tone: "success",
          })
        }
      >
        Show success
      </Button>
      <Button
        role="secondary"
        onClick={() => {
          toast.add({
            title: "Post hidden",
            description: "The post was removed from your shareable kit.",
            action: {
              label: "Undo",
              onClick: () =>
                toast.add({
                  title: "Post restored",
                  tone: "success",
                }),
            },
          });
        }}
      >
        Show action
      </Button>
      <Button
        role="secondary"
        onClick={() => {
          [
            ["Audience synced", "Latest Instagram insights are ready."],
            ["Share link copied", "The public URL is on your clipboard."],
            ["PitchKit published", "Your shareable creator profile is live."],
          ].forEach(([title, description], index) => {
            toast.add({
              title: title!,
              description,
              tone: index === 2 ? "success" : "info",
              duration: null,
            });
          });
        }}
      >
        Stack notifications
      </Button>
      <Toaster position={position} maxVisible={maxVisible} />
    </div>
  );
}

export const StackedNotifications: Story = {
  name: "Pattern — stacked notifications",
  parameters: storyCopySource(`
import { Button, Toaster, toast } from "@thewhatmatters/wmds";

export function App() {
  return (
    <>
      <Button
        onClick={() => {
          toast.add({
            title: "Post hidden",
            description: "The post was removed from your shareable kit.",
            action: {
              label: "Undo",
              onClick: (id) => {
                // Restore the hidden post in app state.
                toast.dismiss(id);
              },
              dismiss: false,
            },
          });
        }}
      >
        Hide post
      </Button>
      <Toaster position="bottom-right" maxVisible={5} />
    </>
  );
}
  `),
  render: (args) => (
    <ToastDemo
      position={args.position ?? "bottom-right"}
      maxVisible={args.maxVisible ?? 5}
    />
  ),
};

export const PlacementReference: Story = {
  name: "Reference — placement",
  args: {
    position: "top-center",
  },
  render: (args) => (
    <ToastDemo
      position={args.position ?? "top-center"}
      maxVisible={args.maxVisible ?? 5}
    />
  ),
};

const kitWidgets = ["Featured posts", "Location map", "Posting activity", "Brands"];

/** What the bar says. The app decides which message may replace which. */
type Message = "undo" | "progress" | "failed";

export interface EditingBarProps {
  /** Save the widgets that are on. Reject to show "Couldn't save". */
  onSave: (widgets: string[]) => Promise<void>;
  widgets?: string[];
}

export function EditingBar({ onSave, widgets = kitWidgets }: EditingBarProps) {
  const [on, setOn] = useState(widgets);
  const [panelOpen, setPanelOpen] = useState(false);
  // Elements in state, not refs: the toast moves when they change.
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const widgetsButton = useRef<HTMLButtonElement>(null);
  const showing = useRef<Message | null>(null);
  const waiting = useRef<ToastOptions | null>(null);

  // One toast with one id: a new message changes its words in place.
  function say(message: Message, options: ToastOptions, retry = false) {
    // "Saving…" and "Saved" never replace an Undo, and replace a failure only when its retry works.
    if (message === "progress" && (showing.current === "undo" || (showing.current === "failed" && !retry))) return;
    // A failure stays until it is retried or closed; a new Undo waits behind it.
    if (message === "undo" && showing.current === "failed") {
      waiting.current = options;
      return;
    }
    // A newer Undo replaces an older one, a waiting one too.
    if (message === "undo") waiting.current = null;
    showing.current = message;
    toast.add({
      id: "editing-bar",
      returnFocus: () => widgetsButton.current,
      ...options,
      onClose: () => {
        showing.current = null;
        const next = waiting.current;
        waiting.current = null;
        if (next != null) say("undo", next);
      },
    });
  }

  async function save(next: string[], { undo, retry = false }: { undo?: ToastOptions; retry?: boolean } = {}) {
    const before = on;
    setOn(next);
    if (undo != null) say("undo", undo);
    // Shown only when a save takes more than a second.
    const slow = setTimeout(
      () => say("progress", { title: "Saving…", tone: "loading", duration: null, dismissible: false }, retry),
      1000,
    );
    try {
      await onSave(next);
      clearTimeout(slow);
      say("progress", { title: "Saved", tone: "success", duration: 3000, dismissible: false }, retry);
    } catch {
      clearTimeout(slow);
      setOn(before);
      say("failed", {
        title: "Couldn’t save",
        tone: "error",
        duration: null,
        action: {
          label: "Try again",
          onClick: () => void save(next, { retry: true }),
          dismiss: false,
        },
      });
    }
  }

  function toggle(name: string, checked: boolean) {
    const next = widgets.filter((item) => (item === name ? checked : on.includes(item)));
    void save(
      next,
      checked
        ? {}
        : {
            undo: {
              title: `${name} hidden`,
              duration: 10000,
              action: { label: "Undo", onClick: () => void save(on) },
            },
          },
    );
  }

  return (
    <>
      <div ref={setBar} className="fixed bottom-6 left-1/2 z-40 w-max -translate-x-1/2">
        <Card variant="floating" shape="pill" padding="bare">
          <div className="flex items-center gap-1.5 p-1.5">
            <Popover open={panelOpen} onOpenChange={setPanelOpen} phone="sheet">
              <Popover.Trigger
                render={
                  <Button ref={widgetsButton} role="secondary" icon={<LayoutGrid />}>
                    {`Widgets ${on.length} of ${widgets.length}`}
                  </Button>
                }
              />
              <Popover.Content title="Widgets" side="top" align="center" sideOffset={18}>
                <div ref={setPanel} className="flex flex-col gap-3">
                  {widgets.map((name) => (
                    <Switch
                      key={name}
                      layout="settings"
                      label={name}
                      checked={on.includes(name)}
                      onChange={(event) => toggle(name, event.target.checked)}
                    />
                  ))}
                </div>
              </Popover.Content>
            </Popover>
          </div>
        </Card>
      </div>
      {/* Above the open panel or sheet, else above the bar. */}
      <Toaster shape="pill" above={panelOpen && panel != null ? panel : bar} />
    </>
  );
}

const editingBarCopy = `
"use client";

import { useRef, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { Button, Card, Popover, Switch, Toaster, toast, type ToastOptions } from "@thewhatmatters/wmds";

const kitWidgets = ["Featured posts", "Location map", "Posting activity", "Brands"];

/** What the bar says. The app decides which message may replace which. */
type Message = "undo" | "progress" | "failed";

export interface EditingBarProps {
  /** Save the widgets that are on. Reject to show "Couldn't save". */
  onSave: (widgets: string[]) => Promise<void>;
  widgets?: string[];
}

export function EditingBar({ onSave, widgets = kitWidgets }: EditingBarProps) {
  const [on, setOn] = useState(widgets);
  const [panelOpen, setPanelOpen] = useState(false);
  // Elements in state, not refs: the toast moves when they change.
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const widgetsButton = useRef<HTMLButtonElement>(null);
  const showing = useRef<Message | null>(null);
  const waiting = useRef<ToastOptions | null>(null);

  // One toast with one id: a new message changes its words in place.
  function say(message: Message, options: ToastOptions, retry = false) {
    // "Saving…" and "Saved" never replace an Undo, and replace a failure only when its retry works.
    if (message === "progress" && (showing.current === "undo" || (showing.current === "failed" && !retry))) return;
    // A failure stays until it is retried or closed; a new Undo waits behind it.
    if (message === "undo" && showing.current === "failed") {
      waiting.current = options;
      return;
    }
    // A newer Undo replaces an older one, a waiting one too.
    if (message === "undo") waiting.current = null;
    showing.current = message;
    toast.add({
      id: "editing-bar",
      returnFocus: () => widgetsButton.current,
      ...options,
      onClose: () => {
        showing.current = null;
        const next = waiting.current;
        waiting.current = null;
        if (next != null) say("undo", next);
      },
    });
  }

  async function save(next: string[], { undo, retry = false }: { undo?: ToastOptions; retry?: boolean } = {}) {
    const before = on;
    setOn(next);
    if (undo != null) say("undo", undo);
    // Shown only when a save takes more than a second.
    const slow = setTimeout(
      () => say("progress", { title: "Saving…", tone: "loading", duration: null, dismissible: false }, retry),
      1000,
    );
    try {
      await onSave(next);
      clearTimeout(slow);
      say("progress", { title: "Saved", tone: "success", duration: 3000, dismissible: false }, retry);
    } catch {
      clearTimeout(slow);
      setOn(before);
      say("failed", {
        title: "Couldn’t save",
        tone: "error",
        duration: null,
        action: {
          label: "Try again",
          onClick: () => void save(next, { retry: true }),
          dismiss: false,
        },
      });
    }
  }

  function toggle(name: string, checked: boolean) {
    const next = widgets.filter((item) => (item === name ? checked : on.includes(item)));
    void save(
      next,
      checked
        ? {}
        : {
            undo: {
              title: \`\${name} hidden\`,
              duration: 10000,
              action: { label: "Undo", onClick: () => void save(on) },
            },
          },
    );
  }

  return (
    <>
      <div ref={setBar} className="fixed bottom-6 left-1/2 z-40 w-max -translate-x-1/2">
        <Card variant="floating" shape="pill" padding="bare">
          <div className="flex items-center gap-1.5 p-1.5">
            <Popover open={panelOpen} onOpenChange={setPanelOpen} phone="sheet">
              <Popover.Trigger
                render={
                  <Button ref={widgetsButton} role="secondary" icon={<LayoutGrid />}>
                    {\`Widgets \${on.length} of \${widgets.length}\`}
                  </Button>
                }
              />
              <Popover.Content title="Widgets" side="top" align="center" sideOffset={18}>
                <div ref={setPanel} className="flex flex-col gap-3">
                  {widgets.map((name) => (
                    <Switch
                      key={name}
                      layout="settings"
                      label={name}
                      checked={on.includes(name)}
                      onChange={(event) => toggle(name, event.target.checked)}
                    />
                  ))}
                </div>
              </Popover.Content>
            </Popover>
          </div>
        </Card>
      </div>
      {/* Above the open panel or sheet, else above the bar. */}
      <Toaster shape="pill" above={panelOpen && panel != null ? panel : bar} />
    </>
  );
}
`;

/** The first save works, the second is slow, the third fails; then again. */
function EditingBarDemo() {
  const saves = useRef(0);
  useEffect(() => () => toast.dismiss(), []);
  return (
    <main className="h-full w-full bg-body p-6">
      <EditingBar
        onSave={async () => {
          const turn = saves.current++ % 3;
          await new Promise((resolve) => setTimeout(resolve, turn === 1 ? 2500 : 300));
          if (turn === 2) throw new Error("offline");
        }}
      />
    </main>
  );
}

const framed = { wmdsLayout: "fullscreen", docs: { story: { inline: false, height: "480px" } } };

export const EditingBarPattern: Story = {
  name: "Pattern — editing bar",
  parameters: withStoryCopySource(
    {
      ...framed,
      docs: {
        ...framed.docs,
        description: {
          story:
            "One pill above a fixed bar, or above the panel the bar opened (a **Sheet** on a phone). The rule for which message replaces which lives in the app, in `say`: an Undo is not replaced by \"Saved\", a failure stays, and a new Undo waits behind it.",
        },
      },
    },
    editingBarCopy,
  ),
  render: () => <EditingBarDemo />,
};

const pillMessages = {
  saving: { title: "Saving…", tone: "loading", dismissible: false },
  saved: { title: "Saved", tone: "success", dismissible: false },
  hidden: { title: "Location map hidden", action: { label: "Undo", onClick: () => undefined } },
  moved: {
    title: "Featured posts moved",
    announcement: "Featured posts moved, 1 of 4",
    action: { label: "Undo", onClick: () => undefined },
  },
  failed: { title: "Couldn’t save", tone: "error", action: { label: "Try again", onClick: () => undefined } },
} satisfies Record<string, ToastOptions>;

type PillMessage = keyof typeof pillMessages;

/** Wait for the pill, and the sheet around it, to finish coming in, so contrast is checked at rest. */
async function pillAtRest() {
  await waitFor(() => {
    const pill = document.querySelector<HTMLElement>("section[data-place=shown] li");
    expect(pill).not.toBeNull();
    for (let node: HTMLElement | null = pill; node != null; node = node.parentElement) {
      expect(getComputedStyle(node).opacity).toBe("1");
    }
  });
}

/** One message at rest over a bar, its open panel (a sheet on a phone), or a panel with no room above it. */
function PillReference({ message, open = false, tall = false }: { message: PillMessage; open?: boolean; tall?: boolean }) {
  const [panelOpen, setPanelOpen] = useState(open);
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  useEffect(() => {
    toast.add({ id: "pill", duration: null, ...pillMessages[message] });
    return () => toast.dismiss();
  }, [message]);
  return (
    <main className="h-full w-full bg-body p-6">
      <div ref={setBar} className="fixed bottom-6 left-1/2 z-40 w-max -translate-x-1/2">
        <Card variant="floating" shape="pill" padding="bare">
          <div className="flex items-center gap-1.5 p-1.5">
            <Popover open={panelOpen} onOpenChange={setPanelOpen} phone="sheet">
              <Popover.Trigger
                render={
                  <Button role="secondary" icon={<LayoutGrid />}>
                    Widgets 4 of 4
                  </Button>
                }
              />
              <Popover.Content title="Widgets" side="top" align="center" sideOffset={18}>
                <div ref={setPanel} className={tall ? "flex h-dvh flex-col gap-3" : "flex flex-col gap-3"}>
                  {kitWidgets.map((name) => (
                    <Switch key={name} layout="settings" label={name} defaultChecked />
                  ))}
                </div>
              </Popover.Content>
            </Popover>
            <Button role="secondary">Theme</Button>
          </div>
        </Card>
      </div>
      <Toaster shape="pill" above={panelOpen && panel != null ? panel : bar} />
    </main>
  );
}

export const PillSaving: Story = {
  name: "Reference — pill, saving",
  parameters: framed,
  render: () => <PillReference message="saving" />,
  play: pillAtRest,
};

export const PillSaved: Story = {
  name: "Reference — pill, saved",
  parameters: framed,
  render: () => <PillReference message="saved" />,
  play: pillAtRest,
};

export const PillUndo: Story = {
  name: "Reference — pill, undo",
  parameters: framed,
  render: () => <PillReference message="hidden" />,
  play: pillAtRest,
};

export const PillFailed: Story = {
  name: "Reference — pill, failed",
  parameters: framed,
  render: () => <PillReference message="failed" />,
  play: pillAtRest,
};

export const PillFailedDark: Story = {
  name: "Reference — pill, failed, dark",
  parameters: framed,
  globals: { theme: "dark" },
  render: () => <PillReference message="failed" />,
  play: pillAtRest,
};

export const PillAbovePanel: Story = {
  name: "Reference — pill above an open popover",
  parameters: framed,
  render: () => <PillReference message="moved" open />,
  play: pillAtRest,
};

export const PillAbovePanelDark: Story = {
  name: "Reference — pill above an open popover, dark",
  parameters: framed,
  globals: { theme: "dark" },
  render: () => <PillReference message="moved" open />,
  play: pillAtRest,
};

export const PillAboveSheet: Story = {
  name: "Reference — pill above an open sheet (390px)",
  parameters: framed,
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => <PillReference message="moved" open />,
  play: pillAtRest,
};

export const PillAboveSheetDark: Story = {
  name: "Reference — pill above an open sheet (390px), dark",
  parameters: framed,
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
  render: () => <PillReference message="moved" open />,
  play: pillAtRest,
};

export const PillHeld: Story = {
  name: "Reference — pill held, no room above the panel",
  parameters: {
    ...framed,
    docs: {
      ...framed.docs,
      description: {
        story:
          "The panel fills the window, so there is no 72px above it. The message is read out at once; the toast shows with its full time when the panel closes.",
      },
    },
  },
  render: () => <PillReference message="moved" open tall />,
};

/** A message with a second line in the pills' place, over an Undo that comes back when it goes. */
export const CardAboveBar: Story = {
  name: "Reference — card above the bar, over a waiting pill",
  parameters: framed,
  render: function CardAboveBarRender() {
    useEffect(() => {
      toast.add({
        id: "rates",
        title: "Rates saved",
        description: "New pitches use these rates.",
        tone: "success",
        shape: "card",
        duration: null,
      });
      return () => toast.dismiss();
    }, []);
    return <PillReference message="hidden" />;
  },
  play: pillAtRest,
};

export const OverOpenDialog: Story = {
  name: "Reference — confirmation over a dialog that stays open",
  parameters: framed,
  render: function OverOpenDialogRender() {
    const [bar, setBar] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(true);
    useEffect(() => () => toast.dismiss(), []);
    return (
      <main className="h-full w-full bg-body p-6">
        <div ref={setBar} className="fixed bottom-6 left-1/2 z-40 w-max -translate-x-1/2">
          <Card variant="floating" shape="pill" padding="bare">
            <div className="p-1.5">
              <Button role="secondary">Widgets 4 of 4</Button>
            </div>
          </Card>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content title="Pitch for Glossier">
            <Button
              onClick={() =>
                toast.add({
                  id: "link",
                  title: "Pitch link copied",
                  description: "Paste it anywhere to share your pitch.",
                  tone: "success",
                  shape: "card",
                  wait: false,
                })
              }
            >
              Copy link
            </Button>
          </Dialog.Content>
        </Dialog>
        <Toaster shape="pill" above={bar} />
      </main>
    );
  },
  // Contrast is checked once the dialog is fully in.
  play: async () => {
    await waitFor(() => {
      const dialog = document.querySelector<HTMLElement>("[role=dialog]");
      expect(dialog).not.toBeNull();
      for (let node = dialog; node != null; node = node.parentElement) {
        expect(getComputedStyle(node).opacity).toBe("1");
      }
    });
  },
};

export const PillInCorner: Story = {
  name: "Reference — pill at an edge of the window",
  parameters: framed,
  render: () => (
    <main className="h-full w-full bg-body p-6">
      <Button
        role="secondary"
        onClick={() => toast.add({ title: "Link copied", tone: "success", dismissible: false })}
      >
        Copy link
      </Button>
      <Toaster shape="pill" position="bottom-center" />
    </main>
  ),
};
