import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { X } from "lucide-react";
import { expect, waitFor, within } from "storybook/test";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Input } from "../../atoms/Input/Input";
import { SelectableCard } from "../../molecules/SelectableCard/SelectableCard";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { AlertDialog, alertDialogConfirmRoles } from "./AlertDialog";
import { Dialog, dialogSizes } from "./Dialog";
import { dialogFooterActionsClasses } from "./dialogStyles";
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

Modal overlay system — **Dialog** for general modals, **AlertDialog** for blocking confirms.

| Pattern | Component | Notes |
|---------|-----------|--------|
| **General modal** | \`Dialog\` + \`Dialog.Content\` | Card shell, optional close, scrim dismiss |
| **Blocking confirm** | \`AlertDialog\` | Cancel + confirm footer; scrim dismiss off by default |
| **Confirm as a sheet on phones** | \`AlertDialog placement="sheet-on-mobile"\` | A bottom sheet below \`md\`, the centred panel from \`md\` |
| **Confirm button size** | \`AlertDialog buttonSize\` | \`md\` (default) — 44px Cancel and confirm, the touch-target minimum; \`sm\` (36px) only in a desktop-only tool |
| **Destructive confirm** | \`AlertDialog confirmRole="destructive"\` | Irreversible actions |
| **Typed confirmation** | \`AlertDialog\` + \`children\` (an **Input**) + \`confirmDisabled\` | \`children\` renders between the description and the actions, outside the description; the field's \`label\` takes markup |
| **Form in modal** | \`Dialog.Content\` + body children + footer actions | \`size="lg"\` for wider forms |
| **Links outside the panel** | \`Dialog.Outside\` beside \`Dialog.Content\` | A pill pinned over the bottom of the window on the page's ink — Privacy, Support, Delete your data under a dialog that can't be closed. In the dialog and its focus trap, after the panel |
| **Full screen on phones** | \`Dialog.Content fullOnMobile\` | Below \`md\` the panel fills the window — square corners, header and footer clear the notch and home indicator, only the body scrolls; from \`md\` the centred panel of its \`size\` |
| **Header as a toolbar** | \`Dialog.Content headerLayout="bar"\` | 56px on phones, 64px from \`md\`, hairline under it: \`headerStart\` (Close **IconButton**) · title · \`headerEnd\` (Save **Button**), \`size="md"\` controls for 44px targets; \`description\` moves into the body |
| **Detail view, media viewer** | \`Dialog.Content size="full"\` | The window less a margin (up to 90rem × 60rem); the whole screen on phones. \`headerEnd\` holds previous / next beside the close; \`aria-labelledby\` names it from a heading in the body. See **Guides/Resource detail** |

Shared overlay: portal to \`document.body\`, \`aria-modal\`, focus trap, scroll lock, **medium** enter/exit motion.

## Anatomy

\`\`\`
Dialog (open / onOpenChange)
├── Dialog.Content — Card shell (rounded-2xl shadow-md)
│   ├── Card.Header — \`headerStart\` | title · \`headerEnd\` + optional IconButton close
│   ├── body — 24px inset copy / form fields
│   └── Card.Footer — Button action cluster
└── Dialog.Outside — optional pill after the panel, 20px over the window's bottom; page ink ground, page-colour links

AlertDialog — same overlay + compact sm panel
├── title
├── description — \`<p>\`, the dialog's aria-describedby
├── children — optional body (an Input), outside the description
└── cancel/confirm Buttons
\`\`\`

## Best practices

- **Do** use **AlertDialog** for irreversible or high-stakes confirms — not a generic **Dialog** with two buttons.
- **Do** compose footer actions from **Button** \`role="secondary"\` + \`primary\` / \`destructive\`.
- **Do** keep \`dismissOnBackdrop={false}\` on blocking alerts — users must choose an action.
- **Don't** shrink **AlertDialog**'s buttons with \`className\` or restyle them up to 44px — the default \`buttonSize="md"\` is 44px.
- **Don't** hand-roll portal/scrim/focus — use **Dialog** / **AlertDialog**.
- **Do** put page links that must stay reachable under a dialog with no close (\`showClose={false}\`, no scrim or Escape dismiss) in **Dialog.Outside** — never in the inert page behind it.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof Dialog>;

export const DefaultDialog: Story = {
  name: "Pattern — dialog",
  render: function DefaultDialogPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Open settings
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content
            title="Notification settings"
            description="Choose how WhatMatters reaches you."
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Save
                </Button>
              </div>
            }
          >
            <p className="text-muted">
              Email digests and push alerts can be configured in your account preferences.
            </p>
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { Button, Dialog } from "@thewhatmatters/wmds";
import { dialogFooterActionsClasses } from "@thewhatmatters/wmds";

export function NotificationSettingsDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open settings
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content
          title="Notification settings"
          description="Choose how WhatMatters reaches you."
          footer={
            <div className={dialogFooterActionsClasses}>
              <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                Save
              </Button>
            </div>
          }
        >
          <p className="text-muted">
            Email digests and push alerts can be configured in your account preferences.
          </p>
        </Dialog.Content>
      </Dialog>
    </>
  );
}
`),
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
        <Dialog.Content
          title="Build your live media kit"
          description="Connect Instagram once and your numbers stay up to date."
          showClose={false}
          footer={<p className="type-supporting text-muted break-all">Signed in as {email}</p>}
        >
          <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
            Connect Instagram
          </Button>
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
          <Dialog.Content
            title="Build your live media kit"
            description="Connect Instagram once and your numbers stay up to date."
            showClose={false}
            footer={<p className="type-supporting text-muted break-all">Signed in as ana.flores@example.com</p>}
          >
            <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
              Connect Instagram
            </Button>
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
            "A dialog that can't be dismissed still leaves a way to the page's links. **Dialog.Outside** draws them on a pill over the bottom of the window — the page's ink as its ground, so it reads on the scrim in both themes — inside the dialog's focus trap: Tab goes Connect → Privacy → Support → Delete your data → back to Connect.",
        },
      },
    },
    outsideSource,
  ),
};

export const FormDialog: Story = {
  name: "Pattern — form dialog",
  render: function FormDialogPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Invite teammate
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content
            size="lg"
            title="Invite teammate"
            description="Send an email invite to join this workspace."
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Send invite
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-4 pb-2">
              <Input label="Email address" />
              <Input label="Role" />
            </div>
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { Button, Dialog, Input } from "@thewhatmatters/wmds";
import { dialogFooterActionsClasses } from "@thewhatmatters/wmds";

export function InviteDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Invite teammate
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content
          size="lg"
          title="Invite teammate"
          description="Send an email invite to join this workspace."
          footer={
            <div className={dialogFooterActionsClasses}>
              <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                Send invite
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 pb-2">
            <Input label="Email address" />
            <Input label="Role" />
          </div>
        </Dialog.Content>
      </Dialog>
    </>
  );
}
`),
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
          <Dialog.Content
            size="lg"
            title="Invite teammates"
            description="Header and footer stay visible — only the body scrolls."
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Send invites
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-4 pb-2">
              {Array.from({ length: 20 }, (_, index) => (
                <Input
                  key={index}
                  label={`Email ${index + 1}`}
                />
              ))}
            </div>
          </Dialog.Content>
        </Dialog>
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
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`placement=\"sheet-on-mobile\"`: below `md` (768px) the confirm sits on the bottom edge, full width, square at the bottom and clear of the home indicator; from `md` it is the centred panel. Same focus, Escape and scrim rules.",
        },
      },
    },
    sheetSource,
  ),
};

const postPickerSource = `
"use client";

import { useState } from "react";
import { Button, Dialog, SelectableCard } from "@thewhatmatters/wmds";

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
      <Dialog.Content
        size="xl"
        title="Pick featured posts"
        description="Up to six, in the order they show on your kit."
        footer={
          <>
            <Button role="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              role="primary"
              onClick={() => {
                onDone(picks);
                onOpenChange(false);
              }}
            >
              Done
            </Button>
          </>
        }
      >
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
      <Dialog.Content
        size="xl"
        title="Pick featured posts"
        description="Up to six, in the order they show on your kit."
        footer={
          <>
            <Button role="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              role="primary"
              onClick={() => {
                onDone(picks);
                onOpenChange(false);
              }}
            >
              Done
            </Button>
          </>
        }
      >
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
            "`size=\"xl\"` is a 65rem (1040px) panel for a wide picker or editor — between `lg` and `full`. Below `md` it fills the window the way `fullOnMobile` does: square corners, the header and footer pinned and clear of the notch and the home indicator, only the body scrolls.",
        },
      },
    },
    postPickerSource,
  ),
};

export const DialogSizes: Story = {
  name: "Reference — sizes",
  parameters: {
    docs: { disable: true },
  },
  render: function DialogSizesReference() {
    return (
      <ul className="type-body flex flex-col gap-2 text-muted">
        {dialogSizes.map((size) => (
          <li key={size}>
            <code>{size}</code> — max width token in <code>dialogPanelSizeClasses</code>
          </li>
        ))}
      </ul>
    );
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

const editProfileSource = `
"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button, Dialog, IconButton, Input } from "@thewhatmatters/wmds";

export interface ProfileValues {
  name: string;
  city: string;
}

export interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: ProfileValues;
  onSave: (values: ProfileValues) => void;
}

export function EditProfileDialog({ open, onOpenChange, initial, onSave }: EditProfileDialogProps) {
  const [values, setValues] = useState<ProfileValues>(initial);
  const changed = values.name !== initial.name || values.city !== initial.city;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        fullOnMobile
        headerLayout="bar"
        showClose={false}
        title="Edit profile"
        headerStart={
          <IconButton role="ghost" size="md" icon={<X />} aria-label="Close" onClick={() => onOpenChange(false)} />
        }
        headerEnd={
          <Button role="primary" size="md" disabled={!changed} onClick={() => onSave(values)}>
            Save
          </Button>
        }
      >
        <div className="flex flex-col gap-5 pb-2">
          <Input
            label="Name"
            value={values.name}
            onChange={(event) => setValues({ ...values, name: event.target.value })}
          />
          <Input
            label="City"
            value={values.city}
            onChange={(event) => setValues({ ...values, city: event.target.value })}
          />
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
`;

export const FullOnMobile: Story = {
  name: "Pattern — full screen on phones",
  render: function FullOnMobilePattern() {
    const [open, setOpen] = useState(true);
    const initial = { name: "Noor Haddad", city: "Austin, Texas" };
    const [values, setValues] = useState(initial);
    const changed = values.name !== initial.name || values.city !== initial.city;
    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Edit profile
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <Dialog.Content
            fullOnMobile
            headerLayout="bar"
            showClose={false}
            title="Edit profile"
            headerStart={
              <IconButton role="ghost" size="md" icon={<X />} aria-label="Close" onClick={() => setOpen(false)} />
            }
            headerEnd={
              <Button role="primary" size="md" disabled={!changed} onClick={() => setOpen(false)}>
                Save
              </Button>
            }
          >
            <div className="flex flex-col gap-5 pb-2">
              <Input
                label="Name"
                value={values.name}
                onChange={(event) => setValues({ ...values, name: event.target.value })}
              />
              <Input
                label="City"
                value={values.city}
                onChange={(event) => setValues({ ...values, city: event.target.value })}
              />
            </div>
          </Dialog.Content>
        </Dialog>
      </>
    );
  },
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", { name: "Edit profile" });
    await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe("1"));
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`fullOnMobile`: below `md` the dialog is the whole window — square corners, the header clears the notch and the body, the only part that scrolls, clears the home indicator. From `md` it is the centred `md` panel. `headerLayout=\"bar\"` makes the header a toolbar — 56px on phones, 64px from `md`, a hairline under it: Close (a ghost **IconButton**) in `headerStart` with `showClose={false}`, the title, Save (**Button** `primary`) in `headerEnd`, both `size=\"md\"` — 44px targets.",
        },
      },
    },
    editProfileSource,
  ),
};
