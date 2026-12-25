import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "../../atoms/Button/Button";
import { Input } from "../../atoms/Input/Input";
import { Notice } from "../../molecules/Notice/Notice";
import { Select, type SelectOption } from "../../molecules/Select/Select";
import { SelectableCard } from "../../molecules/SelectableCard/SelectableCard";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { AlertDialog, alertDialogConfirmRoles } from "./AlertDialog";
import { Dialog, type DialogSize } from "./Dialog";
import { KitPosts, kitPosts } from "../../../storybook/KitPostsExample";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    dismissOnBackdrop: { control: "boolean" },
    dismissOnEscape: { control: "boolean" },
  },
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

Modal overlay system — **Dialog** for general modals, **AlertDialog** for blocking confirms. Every **Dialog** has one frame: a header (the title and the close), a body (the only part that scrolls) and, for a dialog that saves or confirms, a footer (Cancel and the action).

| Pattern | Component | Notes |
|---------|-----------|--------|
| **Dialog that saves** | \`Dialog.Content\` + \`Dialog.Body\` + \`Dialog.Footer primary cancel\` | The action says what it does — "Save", "Create pitch", "Add brand", never "OK" |
| **Save until something changes** | \`Dialog.Footer primary={{ disabled, disabledReason }}\` + \`Dialog unsaved\` | Save stays focusable with the reason in a **Tooltip**; with \`unsaved\`, Escape, the close and Cancel ask "Discard changes?" and the scrim does nothing |
| **Saving** | \`primary={{ status: "loading" }}\` | Busy, focus kept, "Saving…"; for anything but a save pass \`loadingLabel\` ("Connecting…") |
| **Information only** | \`Dialog.Content\` + \`Dialog.Body\`, no footer | The close is the way out |
| **Sizes** | \`size\` \`sm\` · \`md\` (default) · \`lg\` · \`xl\` (1040px) · \`full\` | A centred card from 640px |
| **On phones (below 640px)** | \`phone\` \`card\` (default for \`sm\` / \`md\`) · \`full\` (default for \`lg\` / \`xl\` / \`full\`) | \`card\`: the screen less 16px each side. \`full\`: the whole window, header and footer pinned and clear of the notch and home indicator. Set \`phone="full"\` on a short size whose body is taller than a phone |
| **Phone keyboard** | nothing to set | While a phone keyboard is up (the visible area is at least 150px shorter than the window and a text field has focus), a centred card moves to 16px under the top of what is visible and fits in it (the body scrolls); it slides back when the keyboard closes (no slide with reduced motion). Pinch zoom, a short window and a browser bar sliding away don't move it. A **Combobox** in a dialog opens below its field while about two rows fit there, so its list never covers the field's label |
| **A dialog in a theme or a brand kit** | \`Dialog container={element}\` | The element that carries the theme, kept in state (\`ref={setKit}\`). The dialog, its "Discard changes?" and every **AlertDialog**, **Sheet**, **Popover** and **Tooltip** opened from it take what is set there: \`data-theme\`, a brand kit, your own variables. Without it the dialog is in \`document.body\`, in the page's theme |
| **A picture or a video beside its text** | \`Dialog.Body media label\` | From 640px two equal columns, and only the text scrolls. Below 640px one column and one scroll. From 640px wide and under 560px high (a phone on its side) a \`phone="full"\` dialog fills the window: the media takes 40% at the left, the footer sits under the text. One column wherever the text would get under 16rem (200% text) |
| **Something at the footer's start** | \`Dialog.Footer start\` | A position ("3 of 12"), previous and next — see **Guides/Resource detail** |
| **Blocking confirm** | \`AlertDialog\` | Title, text, Cancel + confirm; no close; scrim dismiss off by default |
| **Confirm as a sheet on phones** | \`AlertDialog placement="sheet-on-mobile"\` | A bottom sheet below \`md\`, the centred panel from \`md\` |
| **Confirm button size** | \`AlertDialog buttonSize\` | \`md\` (default, 44px); \`sm\` (36px) only in a desktop-only tool. Below 640px the two share the row |
| **Destructive confirm** | \`AlertDialog confirmRole="destructive"\` | Irreversible actions |
| **Confirm in progress** | \`AlertDialog confirmStatus="loading"\` | The confirm shows a spinner and \`confirmLoadingLabel\` ("Deleting…"; default "Sending…"); Cancel is off |
| **Typed confirmation** | \`AlertDialog\` + \`children\` (an **Input**) + \`confirmDisabled\` | \`children\` renders between the description and the actions |
| **Confirm failed** | \`AlertDialog notice\` (a **Notice** \`tone="error"\` \`live\`) | Above the description; the dialog stays open |
| **Links outside the panel** | \`Dialog.Outside\` beside \`Dialog.Content\` | A pill over the bottom of the window — Privacy, Support, Delete your data under a dialog that can't be closed |

Shared overlay: portal to \`document.body\` (or \`container\`), \`aria-modal\`, focus trap, scroll lock, **medium** enter/exit motion. Focus goes to the first field (or the close), and back to the control that opened it.

## Anatomy

\`\`\`
Dialog (open / onOpenChange / unsaved)
├── Dialog.Content (title, description, size, phone)
│   ├── header — title (17px semibold; it wraps) · close (44px, on the first line); border-emphasized hairline under it
│   │            only while body content has scrolled under it
│   │            64px from 640px (24px / 12px in), 56px below (16px / 6px)
│   ├── Dialog.Body — scrolls between them (with less than 6rem or half of the panel left for it, the whole panel scrolls); 24px padding (16px on phones), fields 20px apart
│   └── Dialog.Footer — start · Cancel · primary
│                       Button md (44px); from 640px: at the end, 8px apart; below: equal shares
│                       border-emphasized hairline above it only while the body has more below the fold
└── Dialog.Outside — optional pill after the panel

AlertDialog — same overlay, sm panel
├── title (17px semibold), description, optional children
└── Cancel + confirm Buttons (share the row below 640px); Dialog's border-emphasized hairlines: above them only
    while the body has more below the fold, under the title only while content has scrolled under it
\`\`\`

## Best practices

- **Do** give every dialog a title and the close; nothing else goes in the header — no Save, no Back, no close on the left.
- **Do** put Save in **Dialog.Footer** on phones too; it never moves to the header.
- **Do** leave the footer out when the dialog only shows information or saves each change as it's made.
- **Do** keep Save disabled until something changes, with \`disabledReason\`, and set \`unsaved\` once it has.
- **Do** give a save a time limit. While \`primary.status\` is \`"loading"\` nothing closes the dialog: Cancel and the close are off, and Escape and the scrim do nothing, since the save would go on. A request that never ends keeps people in the dialog. **AlertDialog** \`confirmStatus="loading"\` does the same.
- **Do** use **AlertDialog** for irreversible or high-stakes confirms — not a generic **Dialog** with two buttons.
- **Do** give \`container\` an element with no transform, filter or containment, that is not under another part of the page (\`z-index\`). When the themed wrapper is one, put an empty element with the same theme at the end of the page: \`<div ref={setKit} data-theme={theme} />\`.
- **Do** pass one element as \`media\` and give it its height for a phone (\`h-[62dvh]\`); in two columns it fills its column. It stays the same element when a phone is turned, so a video plays on. Pass the same kind of element for each item, and change its content.
- **Don't** put more than one **Dialog.Body**, or anything else beside **Dialog.Footer**, in a dialog with \`media\`: it would be one column.
- **Don't** pass \`headerStart\`, \`headerEnd\`, \`headerLayout\`, \`footer\` or \`fullOnMobile\` — they're deprecated (wmds#225).
- **Don't** hand-roll portal/scrim/focus — use **Dialog** / **AlertDialog**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof Dialog>;

const replyOptions: SelectOption[] = [
  { value: "instant", label: "Tell me right away" },
  { value: "daily", label: "Tell me once a day" },
  { value: "never", label: "Don't tell me" },
];

const notificationSource = `
"use client";

import { useState } from "react";
import { Button, Dialog, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

export interface NotificationValues {
  email: string;
  replies: string;
}

export interface NotificationSettingsDialogProps {
  initial: NotificationValues;
  replyOptions: SelectOption[];
  onSave: (values: NotificationValues) => void;
}

export function NotificationSettingsDialog({ initial, replyOptions, onSave }: NotificationSettingsDialogProps) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(initial);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Notification settings
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content title="Notification settings">
          <Dialog.Body>
            <p className="text-muted">
              Choose where WhatMatters sends your weekly digest and how often you hear about new replies.
            </p>
            <Input
              label="Email for the digest"
              type="email"
              value={values.email}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
            <Select
              label="New replies"
              options={replyOptions}
              value={values.replies}
              onValueChange={(replies) => setValues({ ...values, replies })}
            />
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              onClick: () => {
                onSave(values);
                setOpen(false);
              },
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}
`;

export const DefaultDialog: Story = {
  name: "Pattern — dialog",
  render: function DefaultDialogPattern() {
    const [open, setOpen] = useState(false);
    const [values, setValues] = useState({ email: "maria@suertetx.com", replies: "daily" });

    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Notification settings
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content title="Notification settings">
            <Dialog.Body>
              <p className="text-muted">
                Choose where WhatMatters sends your weekly digest and how often you hear about new replies.
              </p>
              <Input
                label="Email for the digest"
                type="email"
                value={values.email}
                onChange={(event) => setValues({ ...values, email: event.target.value })}
              />
              <Select
                label="New replies"
                options={replyOptions}
                value={values.replies}
                onValueChange={(replies) => setValues({ ...values, replies })}
              />
            </Dialog.Body>
            <Dialog.Footer cancel primary={{ label: "Save", onClick: () => setOpen(false) }} />
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "The frame every dialog shares: the title and the close in the header, the fields in **Dialog.Body**, Cancel and Save in **Dialog.Footer** — at the end from 640px, sharing the row below it.",
        },
      },
    },
    notificationSource,
  ),
};

const outsideSource = `
import { useState } from "react";
import { Button, Dialog, TextLink } from "@thewhatmatters/wmds";

export function ConnectGate({ email }: { email: string }) {
  const [open, setOpen] = useState(true);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open the gate
      </Button>
      <Dialog open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
        <Dialog.Content title="Build your live media kit" showClose={false}>
          <Dialog.Body>
            <p className="text-muted">Connect Instagram once and your numbers stay up to date.</p>
            <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
              Connect Instagram
            </Button>
            <p className="type-supporting text-muted break-all">Signed in as {email}</p>
          </Dialog.Body>
        </Dialog.Content>
        <Dialog.Outside as="nav" aria-label="Account and help">
          <TextLink href="/privacy">Privacy</TextLink>
          <TextLink href="/support">Support</TextLink>
          <TextLink href="/delete">Delete your data</TextLink>
        </Dialog.Outside>
      </Dialog>
    </>
  );
}
`;

export const OutsideLinks: Story = {
  name: "Pattern — links outside the panel",
  render: function OutsideLinksPattern() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Open the gate
        </Button>
        <Dialog open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
          <Dialog.Content title="Build your live media kit" showClose={false}>
            <Dialog.Body>
              <p className="text-muted">Connect Instagram once and your numbers stay up to date.</p>
              <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
                Connect Instagram
              </Button>
              <p className="type-supporting text-muted break-all">Signed in as ana.flores@example.com</p>
            </Dialog.Body>
          </Dialog.Content>
          <Dialog.Outside as="nav" aria-label="Account and help">
            <TextLink href="#privacy">Privacy</TextLink>
            <TextLink href="#support">Support</TextLink>
            <TextLink href="#delete">Delete your data</TextLink>
          </Dialog.Outside>
        </Dialog>
      </>
    );
  },
  // The story opens on load: let the overlay finish fading in before the accessibility scan.
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", { name: "Build your live media kit" });
    await waitFor(() => {
      for (const element of [dialog.parentElement!, dialog, dialog.firstElementChild as HTMLElement]) {
        expect(getComputedStyle(element).opacity).toBe("1");
      }
    });
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A gate with no close (`showClose={false}`) and no footer still leaves a way to the page's links. **Dialog.Outside** draws them on a pill over the bottom of the window — the page's ink as its ground, so it reads on the scrim in both themes — inside the dialog's focus trap: Tab goes Connect → Privacy → Support → Delete your data → back to Connect.",
        },
      },
    },
    outsideSource,
  ),
};

const renameSource = `
"use client";

import { useState } from "react";
import { Button, Dialog, Input } from "@thewhatmatters/wmds";

export interface RenamePitchDialogProps {
  name: string;
  /** Resolves once the new name is saved. */
  onSave: (name: string) => Promise<void>;
}

export function RenamePitchDialog({ name, onSave }: RenamePitchDialogProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(name);
  const [saving, setSaving] = useState(false);
  const changed = draft.trim() !== name && draft.trim() !== "";

  async function save() {
    setSaving(true);
    try {
      await onSave(draft.trim());
      setOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button
        role="secondary"
        onClick={() => {
          setDraft(name);
          setOpen(true);
        }}
      >
        Rename pitch
      </Button>
      <Dialog open={open} onOpenChange={setOpen} unsaved={changed && !saving}>
        <Dialog.Content size="sm" title="Rename pitch">
          <Dialog.Body>
            <Input
              label="Pitch name"
              description="Brands see this name at the top of the pitch."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              disabled: !changed,
              disabledReason: "Change the name to save.",
              status: saving ? "loading" : undefined,
              onClick: () => void save(),
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}
`;

export const FormDialog: Story = {
  name: "Pattern — form dialog",
  render: function FormDialogPattern() {
    const name = "Suerte winter menu, January";
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(name);
    const [saving, setSaving] = useState(false);
    const changed = draft.trim() !== name && draft.trim() !== "";

    function save() {
      setSaving(true);
      window.setTimeout(() => {
        setSaving(false);
        setOpen(false);
      }, 1200);
    }

    return (
      <>
        <Button
          role="secondary"
          onClick={() => {
            setDraft(name);
            setOpen(true);
          }}
        >
          Rename pitch
        </Button>
        <Dialog open={open} onOpenChange={setOpen} unsaved={changed && !saving}>
          <Dialog.Content size="sm" title="Rename pitch">
            <Dialog.Body>
              <Input
                label="Pitch name"
                description="Brands see this name at the top of the pitch."
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
            </Dialog.Body>
            <Dialog.Footer
              cancel
              primary={{
                label: "Save",
                disabled: !changed,
                disabledReason: "Change the name to save.",
                status: saving ? "loading" : undefined,
                onClick: save,
              }}
            />
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "Save is disabled until the name changes — still focusable, with the reason in a **Tooltip** on hover and focus (`disabledReason`). Once it has changed, `unsaved` makes Escape, the close and Cancel ask \"Discard changes?\" first, and a press on the scrim does nothing. While it saves, Save is busy and reads \"Saving…\". `size=\"sm\"` stays a card on phones.",
        },
      },
    },
    renameSource,
  ),
};

export const FooterNotice: Story = {
  name: "Reference — a notice in the footer",
  play: async () => {
    await waitForOpen("Rates");
  },
  parameters: {
    docs: {
      description: {
        story:
          "`Dialog.Footer notice`: a full-width row under the footer's hairline and 12px above the buttons — a **Notice** that a save failed, next to the action it is about.",
      },
    },
  },
  render: function FooterNoticeRender() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Edit rates
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content size="md" title="Rates">
            <Dialog.Body>
              <Input label="Reel" prefix="$" defaultValue="450" />
              <Input label="Story" prefix="$" defaultValue="180" />
            </Dialog.Body>
            <Dialog.Footer
              notice={<Notice tone="error">Couldn&apos;t save your rates. Try again.</Notice>}
              cancel
              primary={{ label: "Save" }}
            />
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
};

export const FormDialogScroll: Story = {
  name: "Pattern — scroll (header/footer pinned)",
  parameters: { docs: { disable: true } },
  render: function FormDialogScrollPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Invite many teammates
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content size="lg" title="Invite teammates">
            <Dialog.Body>
              {Array.from({ length: 20 }, (_, index) => (
                <Input key={index} label={`Email ${index + 1}`} />
              ))}
            </Dialog.Body>
            <Dialog.Footer cancel primary={{ label: "Send invites", onClick: () => setOpen(false) }} />
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
};

export const AlertDialogWithClose: Story = {
  name: "Reference — alert dialog with a close button",
  parameters: {
    docs: {
      description: {
        story:
          "`showClose`: the **Dialog** close (44px ghost **IconButton**, Lucide X, named \"Close\" or `closeLabel`) at the end of the title's line, without growing it. It does what Cancel does (`onCancel`, then closes) and is off while Cancel is. Cancel keeps the first focus.",
      },
    },
  },
  render: function AlertDialogWithCloseRender() {
    const [open, setOpen] = useState(true);
    const [cancelled, setCancelled] = useState(0);
    return (
      <>
        <Button role="destructive" onClick={() => setOpen(true)}>
          Delete project
        </Button>
        <p data-cancelled={cancelled}>Cancelled {cancelled} times</p>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          showClose
          title="Delete this project?"
          description="This removes all tasks and history. You cannot undo this action."
          cancelLabel="Keep project"
          confirmLabel="Delete project"
          confirmRole="destructive"
          onCancel={() => setCancelled((count) => count + 1)}
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const dialog = await waitForOpen("Delete this project?", "alertdialog");
    const body = within(dialog);
    const cancel = body.getByRole("button", { name: "Keep project" });
    await waitFor(() => expect(cancel).toHaveFocus());
    const close = body.getByRole("button", { name: "Close" });
    const title = body.getByRole("heading", { name: "Delete this project?" });
    // The close sits on the title's line and does not grow it: centred on the title.
    const a = close.getBoundingClientRect();
    const t = title.getBoundingClientRect();
    await expect(Math.abs(a.top + a.height / 2 - (t.top + t.height / 2))).toBeLessThan(1.5);
    await expect(a.height).toBe(44);
    close.click();
    await waitFor(() => expect(within(document.body).queryByRole("alertdialog")).toBeNull());
    await expect(canvasElement.querySelector("[data-cancelled]")).toHaveAttribute("data-cancelled", "1");
  },
};

export const AlertDialogNotice: Story = {
  name: "Reference — alert dialog with an error",
  parameters: {
    docs: {
      description: {
        story:
          "`notice`: a **Notice** at the top of the body, above the description — the confirm failed. Give it `tone=\"error\"` and `live` so it is read as it appears; the dialog stays open, the description still describes it, and the buttons keep their place. When the two buttons don't fit side by side (200% text on a phone) they wrap onto lines of their own, inside the panel.",
      },
    },
  },
  // Open from the start: the accessibility check reads colours, so wait for the enter fade to end.
  play: async () => {
    const dialog = await within(document.body).findByRole("alertdialog", { name: "Delete this version?" });
    await waitFor(() => {
      for (let element: HTMLElement | null = dialog; element != null && element !== document.body; element = element.parentElement) {
        expect(getComputedStyle(element).opacity).toBe("1");
      }
    });
  },
  render: function AlertDialogNoticeRender() {
    const [open, setOpen] = useState(true);
    const [failed, setFailed] = useState(true);
    return (
      <>
        <Button role="destructive" onClick={() => setOpen(true)}>
          Delete version
        </Button>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete this version?"
          description="Monday's version goes for good."
          notice={
            failed ? (
              <Notice tone="error" live>
                Couldn&apos;t delete the version. Try again.
              </Notice>
            ) : undefined
          }
          cancelLabel="Keep version"
          confirmLabel="Delete version"
          confirmRole="destructive"
          onConfirm={() => setFailed(!failed)}
        />
      </>
    );
  },
};

export const AlertDialogDestructive: Story = {
  name: "Pattern — alert dialog (destructive)",
  render: function AlertDialogDestructivePattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="destructive" onClick={() => setOpen(true)}>
          Delete project
        </Button>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete this project?"
          description="This removes all tasks and history. You cannot undo this action."
          cancelLabel="Keep project"
          confirmLabel="Delete project"
          confirmRole="destructive"
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { AlertDialog, Button } from "@thewhatmatters/wmds";

export function DeleteProjectAlert() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="destructive" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this project?"
        description="This removes all tasks and history. You cannot undo this action."
        cancelLabel="Keep project"
        confirmLabel="Delete project"
        confirmRole="destructive"
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}
`),
};

function normalizeHandle(value: string): string {
  return value.trim().replace(/^@/, "").toLowerCase();
}

export const AlertDialogTypedConfirmation: Story = {
  name: "Pattern — alert dialog (typed confirmation delete)",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`children` sits between the description and the actions, outside the description `<p>` — `aria-describedby` still names the description alone. The **Input** `label` takes markup, so the handle can be bold. Delete stays off until the typed value matches the handle (a leading `@`, case, and surrounding spaces are ignored); Cancel keeps initial focus, and the field clears on reopen.",
        },
      },
    },
    `
import { useState } from "react";
import { AlertDialog, Button, Input } from "@thewhatmatters/wmds";

function normalizeHandle(value: string): string {
  return value.trim().replace(/^@/, "").toLowerCase();
}

export function DeleteAccountAlert({ handle }: { handle: string }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const matches = typed.trim() !== "" && normalizeHandle(typed) === normalizeHandle(handle);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setTyped("");
    }
  }

  return (
    <>
      <Button role="destructive" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Delete this account?"
        description="This removes the account and everything it owns. You cannot undo this action."
        cancelLabel="Keep account"
        confirmLabel="Delete account"
        confirmRole="destructive"
        confirmDisabled={!matches}
        onConfirm={() => handleOpenChange(false)}
      >
        <Input
          label={
            <>
              Type <strong>{handle}</strong> to confirm
            </>
          }
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
      </AlertDialog>
    </>
  );
}
`,
  ),
  render: function AlertDialogTypedConfirmationPattern() {
    const handle = "@sarah-lee";
    const [open, setOpen] = useState(false);
    const [typed, setTyped] = useState("");
    const matches = typed.trim() !== "" && normalizeHandle(typed) === normalizeHandle(handle);

    function handleOpenChange(next: boolean) {
      setOpen(next);
      if (!next) {
        setTyped("");
      }
    }

    return (
      <>
        <Button role="destructive" onClick={() => setOpen(true)}>
          Delete account
        </Button>
        <AlertDialog
          open={open}
          onOpenChange={handleOpenChange}
          title="Delete this account?"
          description="This removes the account and everything it owns. You cannot undo this action."
          cancelLabel="Keep account"
          confirmLabel="Delete account"
          confirmRole="destructive"
          confirmDisabled={!matches}
          onConfirm={() => handleOpenChange(false)}
        >
          <Input
            label={
              <>
                Type <strong>{handle}</strong> to confirm
              </>
            }
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </AlertDialog>
      </>
    );
  },
};

export const AlertDialogPrimary: Story = {
  name: "Pattern — alert dialog (primary)",
  render: function AlertDialogPrimaryPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Publish changes
        </Button>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Publish updates?"
          description="Residents will see the new occupancy thresholds immediately."
          confirmLabel="Publish"
          confirmRole="primary"
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
};

const sheetSource = `
import { useState } from "react";
import { AlertDialog, Button } from "@thewhatmatters/wmds";

export function SignOutConfirm({ onSignOut }: { onSignOut: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Sign out
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        placement="sheet-on-mobile"
        title="Sign out?"
        description="Your kit stays live. Sign in again with a code from your email."
        confirmLabel="Sign out"
        onConfirm={() => {
          setOpen(false);
          onSignOut();
        }}
      />
    </>
  );
}
`;

export const AlertDialogSheetOnMobile: Story = {
  name: "Pattern — alert dialog (sheet on phones)",
  render: function AlertDialogSheetPattern() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Sign out
        </Button>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          placement="sheet-on-mobile"
          title="Sign out?"
          description="Your kit stays live. Sign in again with a code from your email."
          confirmLabel="Sign out"
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
  play: async () => {
    await waitForOpen("Sign out?", "alertdialog");
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`placement=\"sheet-on-mobile\"`: below 640px the confirm sits on the bottom edge, full width, square at the bottom and clear of the home indicator; from 640px it is the centred panel. Same focus, Escape and scrim rules.",
        },
      },
    },
    sheetSource,
  ),
};

const postPickerSource = `
"use client";

import { useState } from "react";
import { Dialog, SelectableCard } from "@thewhatmatters/wmds";

export interface PickerPost {
  id: string;
  image: string;
  caption: string;
  reach: string;
}

export interface PostPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  posts: PickerPost[];
  /** Ids already featured, in kit order. */
  initialPicks: string[];
  onDone: (ids: string[]) => void;
}

const limit = 6;

export function PostPickerDialog({ open, onOpenChange, posts, initialPicks, onDone }: PostPickerDialogProps) {
  const [picks, setPicks] = useState(initialPicks);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size="xl" title="Pick featured posts" description="Up to six, in the order they show on your kit.">
        <Dialog.Body>
          <SelectableCard.Group
            label="Your posts"
            layout="grid"
            columns={{ base: 2, md: 3, lg: 4 }}
            numbered
            max={limit}
            limitReason={\`\${picks.length} of \${limit}. Remove one to pick another.\`}
            values={picks}
            onValuesChange={setPicks}
          >
            {posts.map((post) => (
              <SelectableCard
                key={post.id}
                value={post.id}
                media={<img src={post.image} alt={post.caption} />}
                title={\`\${post.reach} reach\`}
              />
            ))}
          </SelectableCard.Group>
        </Dialog.Body>
        <Dialog.Footer
          cancel
          primary={{
            label: "Done",
            onClick: () => {
              onDone(picks);
              onOpenChange(false);
            },
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}
`;

interface PickerPost {
  id: string;
  image: string;
  caption: string;
  reach: string;
}

interface PostPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  posts: PickerPost[];
  /** Ids already featured, in kit order. */
  initialPicks: string[];
  onDone: (ids: string[]) => void;
}

const pickerLimit = 6;

function PostPickerDialog({ open, onOpenChange, posts, initialPicks, onDone }: PostPickerDialogProps) {
  const [picks, setPicks] = useState(initialPicks);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content size="xl" title="Pick featured posts" description="Up to six, in the order they show on your kit.">
        <Dialog.Body>
          <SelectableCard.Group
            label="Your posts"
            layout="grid"
            columns={{ base: 2, md: 3, lg: 4 }}
            numbered
            max={pickerLimit}
            limitReason={`${picks.length} of ${pickerLimit}. Remove one to pick another.`}
            values={picks}
            onValuesChange={setPicks}
          >
            {posts.map((post) => (
              <SelectableCard
                key={post.id}
                value={post.id}
                media={<img src={post.image} alt={post.caption} />}
                title={`${post.reach} reach`}
              />
            ))}
          </SelectableCard.Group>
        </Dialog.Body>
        <Dialog.Footer
          cancel
          primary={{
            label: "Done",
            onClick: () => {
              onDone(picks);
              onOpenChange(false);
            },
          }}
        />
      </Dialog.Content>
    </Dialog>
  );
}

const pickerPosts: PickerPost[] = [
  { id: "p1", image: "/sample/media-dish.svg", caption: "Plated special", reach: "48.2k" },
  { id: "p2", image: "/sample/media-patio.svg", caption: "Patio lunch", reach: "31.9k" },
  { id: "p3", image: "/sample/media-room.svg", caption: "Dining room at night", reach: "22.4k" },
  { id: "p4", image: "/sample/media-light.svg", caption: "Studio shelf", reach: "18.7k" },
  { id: "p5", image: "/sample/media-dish.svg", caption: "Tasting menu", reach: "12.3k" },
  { id: "p6", image: "/sample/media-patio.svg", caption: "Summer terrace", reach: "9.8k" },
  { id: "p7", image: "/sample/media-room.svg", caption: "Private room", reach: "7.1k" },
  { id: "p8", image: "/sample/media-light.svg", caption: "Morning bake", reach: "5.6k" },
];

export const WidePicker: Story = {
  name: "Pattern — wide picker",
  render: function WidePickerPattern() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Pick featured posts
        </Button>
        <PostPickerDialog
          open={open}
          onOpenChange={setOpen}
          posts={pickerPosts}
          initialPicks={["p1", "p3"]}
          onDone={() => undefined}
        />
      </>
    );
  },
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", { name: "Pick featured posts" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`size=\"xl\"` is a 65rem (1040px) panel for a wide picker or editor — between `lg` and `full`. Below 640px it fills the window (`phone` defaults to `full` for `xl`): square corners, the header and footer pinned and clear of the notch and the home indicator, only the body scrolls.",
        },
      },
    },
    postPickerSource,
  ),
};

const kitPostsSource = `
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, SquareArrowOutUpRight } from "lucide-react";
import { Button, Dialog, IconButton, Media } from "@thewhatmatters/wmds";

export interface KitPost {
  id: string;
  /** "Reel", "Carousel" or "Feed post": the dialog's title. */
  type: string;
  image: string;
  alt: string;
  date: string;
  caption: string;
  href: string;
}

export interface KitPostsProps {
  /** The kit's theme; a wrapper with your own variables works the same. */
  theme: string;
  posts: KitPost[];
}

export function KitPosts({ theme, posts }: KitPostsProps) {
  const [kit, setKit] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const post = posts[index];

  return (
    <div ref={setKit} data-theme={theme} className="bg-body p-6 text-fg">
      <ul className="grid max-w-3xl grid-cols-2 gap-6 md:grid-cols-3">
        {posts.map((item, place) => (
          <li key={item.id} className="relative">
            <Media src={item.image} alt={item.alt} ratio="4/5" />
            <IconButton
              emphasis="surface"
              size="2xs"
              className="absolute bottom-2.5 left-2.5"
              icon={<Maximize2 strokeWidth={2} />}
              aria-label={\`Open post \${place + 1}: \${item.caption.slice(0, 40)}\`}
              aria-haspopup="dialog"
              title=""
              onClick={() => {
                setIndex(place);
                setOpen(true);
              }}
            />
          </li>
        ))}
      </ul>
      <Dialog open={open} onOpenChange={setOpen} container={kit}>
        <Dialog.Content size="xl" title={post.type} initialFocus="dialog">
          <Dialog.Body
            label="Caption"
            media={
              <div className="h-[62dvh] overflow-hidden rounded-[var(--radius-card-body)] bg-neutral">
                <img src={post.image} alt={post.alt} className="size-full object-contain" />
              </div>
            }
          >
            <div className="flex flex-col gap-2">
              <p className="type-supporting text-muted">{post.date}</p>
              <p className="whitespace-pre-line break-words">{post.caption}</p>
            </div>
          </Dialog.Body>
          <Dialog.Footer
            start={
              <div className="-ms-3 flex items-center gap-1">
                <IconButton
                  icon={<ChevronLeft strokeWidth={2} />}
                  aria-label="Previous post"
                  disabled={index === 0}
                  onClick={() => setIndex(index - 1)}
                />
                <IconButton
                  icon={<ChevronRight strokeWidth={2} />}
                  aria-label="Next post"
                  disabled={index === posts.length - 1}
                  onClick={() => setIndex(index + 1)}
                />
                <p aria-live="polite" className="type-supporting ms-1 text-muted">
                  <span className="max-sm:sr-only">Post </span>
                  {index + 1} of {posts.length}
                </p>
              </div>
            }
          >
            <Button
              role="ghost"
              external
              externalIcon={false}
              icon={<SquareArrowOutUpRight strokeWidth={2} />}
              render={<a href={post.href} />}
              className="max-sm:!w-auto max-sm:justify-self-end -me-4 !pe-4 max-sm:-ms-2 max-sm:justify-end"
            >
              View on Instagram
            </Button>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog>
    </div>
  );
}
`;

export const PostBesideCaption: Story = {
  name: "Pattern — post beside its caption",
  render: () => <KitPosts theme="studio" posts={kitPosts} />,
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole("button", { name: /^Open post 1/ }).click();
    const dialog = await waitForOpen("Reel");
    expect(dialog.closest("[data-theme]")).toHaveAttribute("data-theme", "studio");
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A post from a kit in the kit's own theme. `container` places the dialog in the kit's wrapper, so it has the theme and every variable set there, and follows a change while it is open. **Dialog.Body** `media` puts the picture beside the caption from 640px, where only the caption scrolls; over it on a phone, in one scroll; and on a phone on its side the dialog fills the window and the footer sits under the caption. The round open sign on each picture is **IconButton** `emphasis=\"surface\"` `size=\"2xs\"`.",
        },
      },
    },
    kitPostsSource,
  ),
};

const settingsFields = [
  { label: "Weekly digest day", value: "monday", options: [{ value: "monday", label: "Monday" }, { value: "friday", label: "Friday" }] },
  { label: "Time zone", value: "central", options: [{ value: "central", label: "Central Time (Austin)" }, { value: "eastern", label: "Eastern Time" }] },
  { label: "Pitch opened alerts", value: "first", options: [{ value: "first", label: "Only the first open" }, { value: "every", label: "Every open" }] },
] as const;

/** The frame at one size, open on load — the size references and the footer hairline. */
function FrameSpecimen({ size, phone, long = false, title }: { size: DialogSize; phone?: "full" | "card"; long?: boolean; title: string }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Open {title}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size={size} phone={phone} title={title}>
          <Dialog.Body>
            <p className="text-muted">
              Choose where WhatMatters sends your weekly digest and how often you hear about new replies.
            </p>
            <Input label="Email for the digest" type="email" defaultValue="maria@suertetx.com" />
            <Select label="New replies" options={replyOptions} defaultValue="daily" />
            {long ? (
              <>
                {settingsFields.map((field) => (
                  <Select key={field.label} label={field.label} options={[...field.options]} defaultValue={field.value} />
                ))}
                <Input label="Second email (optional)" type="email" defaultValue="bookings@suertetx.com" />
                <Select label="Language" options={[{ value: "en", label: "English" }, { value: "es", label: "Español" }]} defaultValue="en" />
                <Input label="Reply-to name" defaultValue="Maria at Suerte" />
              </>
            ) : null}
          </Dialog.Body>
          <Dialog.Footer cancel primary={{ label: "Save", onClick: () => setOpen(false) }} />
        </Dialog.Content>
      </Dialog>
    </>
  );
}

/** The panel once its fade has ended: the accessibility check reads colours, so it runs on the opaque panel. */
const waitForOpen = async (name: string, role: "dialog" | "alertdialog" = "dialog") => {
  const dialog = await within(document.body).findByRole(role, { name });
  await waitFor(() => {
    for (let node: Element | null = dialog; node != null; node = node.parentElement) {
      expect(getComputedStyle(node).opacity).toBe("1");
    }
  });
  return dialog;
};

export const SizeSm: Story = {
  name: "Reference — size sm",
  parameters: { docs: { disable: true } },
  render: () => <FrameSpecimen size="sm" title="Notification settings" />,
  play: async () => {
    await waitForOpen("Notification settings");
  },
};

export const SizeMd: Story = {
  name: "Reference — size md",
  parameters: { docs: { disable: true } },
  render: () => <FrameSpecimen size="md" title="Notification settings" />,
  play: async () => {
    await waitForOpen("Notification settings");
  },
};

export const SizeLg: Story = {
  name: "Reference — size lg",
  parameters: { docs: { disable: true } },
  render: () => <FrameSpecimen size="lg" title="Notification settings" />,
  play: async () => {
    await waitForOpen("Notification settings");
  },
};

export const SizeXl: Story = {
  name: "Reference — size xl",
  parameters: { docs: { disable: true } },
  render: () => <FrameSpecimen size="xl" title="Notification settings" />,
  play: async () => {
    await waitForOpen("Notification settings");
  },
};

export const SizeTall: Story = {
  name: "Reference — tall (md, phone full)",
  parameters: { docs: { disable: true } },
  render: () => <FrameSpecimen size="md" phone="full" long title="Notification settings" />,
  play: async () => {
    await waitForOpen("Notification settings");
  },
};

export const FooterHairlineAtEnd: Story = {
  name: "Reference — footer hairline, scrolled to the end",
  parameters: { docs: { disable: true } },
  render: () => <FrameSpecimen size="md" phone="full" long title="Notification settings" />,
  play: async () => {
    const dialog = await waitForOpen("Notification settings");
    const body = dialog.querySelector<HTMLElement>("[data-dialog-body]")!;
    body.scrollTop = body.scrollHeight;
    await waitFor(() => expect(dialog.querySelector("[data-dialog-footer]")).not.toHaveAttribute("data-ruled"));
  },
};

export const AlertDialogConfirmRoles: Story = {
  name: "Reference — confirm roles",
  parameters: {
    docs: { disable: true },
  },
  render: function AlertDialogRolesReference() {
    return (
      <ul className="type-body flex flex-col gap-2 text-muted">
        {alertDialogConfirmRoles.map((role) => (
          <li key={role}>
            <code>confirmRole="{role}"</code>
          </li>
        ))}
      </ul>
    );
  },
};

export const TallHeader: Story = {
  name: "Reference — a long title, and a tall header that scrolls with the panel",
  render: function TallHeaderRender() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Connect an account
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content
            title="Connect Instagram and your live media kit is ready to send to every brand you pitch"
            description="Connect once and your kit keeps your numbers, audience and best posts up to date."
          >
            <Dialog.Body>
              <p className="m-0">Works with a creator or business account.</p>
              <Button role="secondary">Read how it works</Button>
            </Dialog.Body>
            <Dialog.Footer cancel primary={{ label: "Connect" }} />
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "A long title wraps, and the close stays on its first line. The header and the footer stay while the body scrolls between them; when they leave it less than half of the panel, or less than 6rem (a phone at 200% text, a very short window) and the content doesn't fit, title, body and footer scroll together under a strip that holds only the close. When a word of the title would break beside the close and is whole on the full width, the close takes the same strip and the title starts under it. It changes back when there is room again, at the same scroll position and with focus where it was. Nothing to set.",
      },
    },
  },
};

const fullOnPhoneSource = `
"use client";

import { useState } from "react";
import { Button, Dialog, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

export interface DigestField {
  label: string;
  options: SelectOption[];
  defaultValue: string;
}

export interface DigestSettingsDialogProps {
  email: string;
  fields: DigestField[];
  onSave: () => void;
}

export function DigestSettingsDialog({ email, fields, onSave }: DigestSettingsDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Notification settings
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size="md" phone="full" title="Notification settings">
          <Dialog.Body>
            <p className="text-muted">
              Choose where WhatMatters sends your weekly digest and how often you hear about new replies.
            </p>
            <Input label="Email for the digest" type="email" defaultValue={email} />
            {fields.map((field) => (
              <Select key={field.label} label={field.label} options={field.options} defaultValue={field.defaultValue} />
            ))}
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              onClick: () => {
                onSave();
                setOpen(false);
              },
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}
`;

export const FullOnMobile: Story = {
  name: "Pattern — full screen on phones",
  render: () => <FrameSpecimen size="md" phone="full" long title="Notification settings" />,
  play: async () => {
    await waitForOpen("Notification settings");
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`phone=\"full\"`: below 640px the dialog is the whole window — square corners, the header (title and close) clears the notch, the body is the only part that scrolls and the footer (Cancel and Save, sharing the row, 44px) clears the home indicator. A hairline sits over the footer while the body has more below the fold. From 640px it is the centred `md` card. Use it on a short size whose body is taller than a phone; `lg`, `xl` and `full` already default to it.",
        },
      },
    },
    fullOnPhoneSource,
  ),
};
