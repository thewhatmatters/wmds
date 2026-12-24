import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Input } from "../../atoms/Input/Input";
import { Switch } from "../../atoms/Switch/Switch";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { useSheetParam } from "../../../lib/sheetParam/useSheetParam";
import { withSheetParam } from "../../../lib/sheetParam/sheetParam";
import { lockedViewportStory } from "../../../lib/viewports";
import { Sheet, sheetSides, sheetSizes } from "./Sheet";
import { dialogFooterActionsClasses } from "../Dialog/dialogStyles";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";

const meta = {
  title: "Components/Sheet",
  component: Sheet,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "padded",
    docs: {
      description: {
        component: `
## Usage

Dismissible edge overlay — bottom drawer or side sheet. Shares portal scrim, focus trap, and scroll lock with **Dialog**.

| Pattern | Props |
|---------|--------|
| **Bottom drawer** | \`side="bottom"\` (default) — mobile filters, short forms |
| **End sheet** | \`side="end"\` — detail rail, settings on desktop |
| **Start sheet** | \`side="start"\` — nav or tool palette |
| **Size** | \`sm\` / \`md\` / \`lg\` — max-height (bottom) or width (side) |
| **Links outside the panel** | \`Sheet.Outside\` beside \`Sheet.Content\` — a pill on the scrim, 12px above a bottom sheet (under a side sheet's panel), on the page's ink — Privacy, Support, Delete your data under a sheet that can't be closed. In the dialog and its focus trap, after the panel; each link 44px tall |
| **Line under the header** | \`headerRule="always"\` (default) or \`"scrolled"\` — no line at rest, back while content is scrolled under the header. For content that starts with a line of its own: that line sits 12px under the title or description, or under the close button's 44px tap area when that ends lower |

Below \`md\`: \`side="end"\` is **full-screen** — no inset, no radius, close stays top-right; the header and footer stay pinned, only the body scrolls, and the footer clears the home indicator (safe-area padding). From \`md\` it is a rail with a light scrim. \`bottom\` and \`start\` keep a 16px strip of scrim on the trailing edge below \`md\`.

\`headerActions\` puts controls before the close — **IconButton** \`size="sm"\` for previous / next, share, open in full. The URL helper **\`useSheetParam(kind)\`** keeps one sheet in \`?sheet=<kind>&id=<id>\` — see **Pattern — side sheet URL deep link**.

Use **Panel** when the page should stay interactive without a scrim — see **Components/Panel**.

## Anatomy

\`\`\`
Sheet (open / onOpenChange)
├── Sheet.Content — Card header rhythm + scrollable body + optional footer
│   ├── header — \`headerStart\` | title | \`headerActions\` + close (**Card.Header** \`start\` | \`end\`)
│   ├── body — flex-1 overflow-y scroll
│   └── footer — pinned (shrink-0), end-aligned Button cluster
└── Sheet.Outside — optional pill after the panel, on the scrim: above a bottom sheet, under a side sheet's panel
\`\`\`

## Best practices

- **Do** use **bottom** on mobile for filters and compact flows.
- **Do** use **end** for the detail of a row; give it a footer for the decision (Approve, Deny) so it stays in reach on a phone.
- **Do** put a deep-linkable detail in the URL with \`useSheetParam\` so Back closes it and a shared link opens it.
- **Do** dismiss via scrim, Escape, and close — same as **Dialog**.
- **Don't** use for blocking confirms — **AlertDialog**.
- **Don't** use \`top\` — not a WMDS pattern; use **bottom** or side sheets only.
- **Do** put page links that must stay reachable under a sheet with no close (\`showClose={false}\`, no scrim or Escape dismiss) in **Sheet.Outside** — never in the inert page behind it.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof Sheet>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof Sheet>;

export const BottomSheet: Story = {
  name: "Pattern — bottom sheet",
  render: function BottomSheetPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Filter results
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            title="Filters"
            description="Refine the occupancy view."
            headerStart={<SlidersHorizontal strokeWidth={2} />}
            size="md"
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                  Reset
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Apply
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-4 pb-4">
              <Input label="Minimum occupancy %" />
              <Input label="Market" />
            </div>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { Button, Input, Sheet } from "@thewhatmatters/wmds";
import { dialogFooterActionsClasses } from "@thewhatmatters/wmds";

export function FilterSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Filter results
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content
          title="Filters"
          description="Refine the occupancy view."
          footer={
            <div className={dialogFooterActionsClasses}>
              <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                Reset
              </Button>
              <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                Apply
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-4 pb-4">
            <Input label="Minimum occupancy %" />
            <Input label="Market" />
          </div>
        </Sheet.Content>
      </Sheet>
    </>
  );
}
`),
};

export const EndSheet: Story = {
  name: "Pattern — end sheet",
  render: function EndSheetPattern() {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState(true);

    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Open settings
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            side="end"
            size="md"
            title="Settings"
            description="Workspace preferences"
          >
            <div className="flex flex-col gap-4 pb-4">
              <Switch
                layout="settings"
                label="Email notifications"
                checked={notifications}
                onChange={(event) => setNotifications(event.target.checked)}
              />
              <Switch
                layout="settings"
                label="Weekly digest"
                checked={!notifications}
                onChange={() => undefined}
              />
            </div>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: storyCopySource(`
import { useState } from "react";
import { Button, Sheet, Switch } from "@thewhatmatters/wmds";

export function SettingsSheet() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(true);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open settings
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content
          side="end"
          title="Settings"
          description="Workspace preferences"
        >
          <Switch
            layout="settings"
            label="Email notifications"
            checked={notifications}
            onChange={(event) => setNotifications(event.target.checked)}
          />
        </Sheet.Content>
      </Sheet>
    </>
  );
}
`),
};

const outsideSource = `
import { useState } from "react";
import { Button, Sheet, TextLink } from "@thewhatmatters/wmds";

export function ConnectGateSheet({ email }: { email: string }) {
  const [open, setOpen] = useState(true);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open the gate
      </Button>
      <Sheet open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
        <Sheet.Content
          title="Build your live media kit"
          description="Connect Instagram once and your numbers stay up to date."
          showClose={false}
          size="sm"
          footer={<p className="type-supporting text-muted break-all">Signed in as {email}</p>}
        >
          <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
            Connect Instagram
          </Button>
        </Sheet.Content>
        <Sheet.Outside as="nav" aria-label="Account and help">
          <TextLink href="/privacy">Privacy</TextLink>
          <TextLink href="/support">Support</TextLink>
          <TextLink href="/delete">Delete your data</TextLink>
        </Sheet.Outside>
      </Sheet>
    </>
  );
}
`;

export const OutsideLinks: Story = {
  name: "Pattern — links outside the sheet",
  render: function OutsideLinksPattern() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Open the gate
        </Button>
        <Sheet open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
          <Sheet.Content
            title="Build your live media kit"
            description="Connect Instagram once and your numbers stay up to date."
            showClose={false}
            size="sm"
            footer={<p className="type-supporting text-muted break-all">Signed in as ana.flores@example.com</p>}
          >
            <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
              Connect Instagram
            </Button>
          </Sheet.Content>
          <Sheet.Outside as="nav" aria-label="Account and help">
            <TextLink href="#privacy">Privacy</TextLink>
            <TextLink href="#support">Support</TextLink>
            <TextLink href="#delete">Delete your data</TextLink>
          </Sheet.Outside>
        </Sheet>
      </>
    );
  },
  // The story opens on load: let the overlay fade and the panel slide finish before the accessibility scan.
  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", { name: "Build your live media kit" });
    await waitFor(() => {
      expect(getComputedStyle(dialog.parentElement!).opacity).toBe("1");
      expect(getComputedStyle(dialog.firstElementChild as HTMLElement).transform).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    });
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A bottom sheet that can't be dismissed still leaves a way to the page's links. **Sheet.Outside** draws them on a pill on the scrim, 12px above the sheet — the page's ink as its ground, so it reads on the scrim in both themes — inside the sheet's focus trap: Tab goes Connect → Privacy → Support → Delete your data → back to Connect. Each link is 44px tall.",
        },
      },
    },
    outsideSource,
  ),
};

export const BottomSheetScroll: Story = {
  name: "Pattern — scroll (header/footer pinned)",
  parameters: { docs: { disable: true } },
  render: function BottomSheetScrollPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Open long filter list
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            title="Filters"
            description="Header and footer stay visible — only the body scrolls."
            size="md"
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="secondary" onClick={() => setOpen(false)}>
                  Reset
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Apply
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-3 pb-4">
              {Array.from({ length: 24 }, (_, index) => (
                <Input
                  key={index}
                  label={`Filter ${index + 1}`}
                />
              ))}
            </div>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
};

const sectionNames = [
  "About", "Audience", "Top posts", "Rates", "Past work", "Reviews", "Questions", "Services", "Press", "Contact",
  "Locations", "Schedule", "Gallery", "Awards", "Partners", "Newsletter", "Shop", "Events", "Links", "Policies",
];

export const HeaderRule: Story = {
  name: "Reference — header line only while scrolled",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: function HeaderRuleRender() {
    const [open, setOpen] = useState(false);
    const [shown, setShown] = useState<Record<string, boolean>>({});

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Sections
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content title="Sections" size="sm" headerRule="scrolled">
            <ul className="m-0 list-none p-0">
              {sectionNames.map((name) => (
                <li key={name} className="border-t border-border py-1">
                  <Switch
                    layout="settings"
                    label={name}
                    checked={shown[name] ?? true}
                    onChange={(event) => {
                      const { checked } = event.currentTarget;
                      setShown((now) => ({ ...now, [name]: checked }));
                    }}
                  />
                </li>
              ))}
            </ul>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "The rows bring their own line at the top, so `headerRule=\"scrolled\"` leaves the header's out at rest. Scroll the list: the header's line comes back, full width and a step stronger than the rows' lines. Its 1px is always kept, so nothing moves.",
      },
    },
  },
};

export const TallHeader: Story = {
  name: "Reference — a tall header scrolls with the panel",
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: function TallHeaderRender() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Connect an account
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            size="lg"
            title="Connect Instagram and your live media kit is ready to send"
            description="Connect once and your kit keeps your numbers, audience and best posts up to date. It is public as soon as you connect."
          >
            <div className="flex flex-col items-start gap-4">
              <p className="m-0">Works with a creator or business account.</p>
              <Button>Connect Instagram</Button>
              <Button role="secondary">Not now</Button>
            </div>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          "The header stays while the body scrolls under it. When the header and the footer leave the body less than half of the sheet, or less than 6rem (a phone at 200% text, a very short window) and the content doesn't fit, the title, the description, the body and the footer scroll together under a strip that holds only the close. It changes back when there is room again, at the same scroll position and with focus where it was. Nothing to set. To see it, open the sheet in a window 320px wide with the browser's text at 200%.",
      },
    },
  },
};

export const SheetReference: Story = {
  name: "Reference — sides and sizes",
  parameters: { docs: { disable: true } },
  render: () => (
    <div className="type-body flex flex-col gap-3 text-muted">
      <p>
        <strong className="text-fg">Sides:</strong> {sheetSides.join(", ")}
      </p>
      <p>
        <strong className="text-fg">Sizes:</strong> {sheetSizes.join(", ")}
      </p>
    </div>
  ),
};

interface DetailItem {
  id: string;
  name: string;
  kind: string;
  waiting: string;
}

const detailItems: DetailItem[] = [
  { id: "maya-chen", name: "Maya Chen", kind: "Creator application", waiting: "3 days" },
  { id: "field-notes-q4", name: "Field notes: Q4 studio update", kind: "Post", waiting: "2 days" },
  { id: "dev-patel", name: "Dev Patel", kind: "Creator application", waiting: "1 day" },
];

const sideSheetCode = `
import { useState } from "react";
import { Button, Sheet, dialogFooterActionsClasses } from "@thewhatmatters/wmds";

export function ApprovalSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Review Maya Chen
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content
          side="end"
          size="md"
          title="Maya Chen"
          description="Creator application, waiting 3 days"
          footer={
            <div className={dialogFooterActionsClasses}>
              <Button size="sm" role="outline" onClick={() => setOpen(false)}>
                Deny
              </Button>
              <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                Approve
              </Button>
            </div>
          }
        >
          <p>Writes about independent studios. Two published samples attached.</p>
        </Sheet.Content>
      </Sheet>
    </>
  );
}
`;

export const SideSheet: Story = {
  name: "Pattern — side sheet",
  render: function SideSheetPattern() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="primary" onClick={() => setOpen(true)}>
          Review Maya Chen
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            side="end"
            size="md"
            title="Maya Chen"
            description="Creator application, waiting 3 days"
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="outline" onClick={() => setOpen(false)}>
                  Deny
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Approve
                </Button>
              </div>
            }
          >
            <p>Writes about independent studios. Two published samples attached.</p>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A detail rail. From md it sits at the end edge over a light scrim; below md it fills the screen. The header and footer stay pinned and the body scrolls.",
        },
      },
    },
    sideSheetCode,
  ),
};

const headerActionsCode = `
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button, IconButton, Sheet } from "@thewhatmatters/wmds";

export function StepThroughSheet() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const names = ["Maya Chen", "Field notes: Q4 studio update", "Dev Patel"];

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Review queue
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content
          side="end"
          title={names[index]}
          description={\`\${index + 1} of \${names.length}\`}
          headerActions={
            <>
              <IconButton
                size="sm"
                role="ghost"
                icon={<ChevronUp strokeWidth={2} />}
                aria-label="Previous"
                disabled={index === 0}
                onClick={() => setIndex(index - 1)}
              />
              <IconButton
                size="sm"
                role="ghost"
                icon={<ChevronDown strokeWidth={2} />}
                aria-label="Next"
                disabled={index === names.length - 1}
                onClick={() => setIndex(index + 1)}
              />
            </>
          }
        >
          <p>Detail for {names[index]}.</p>
        </Sheet.Content>
      </Sheet>
    </>
  );
}
`;

export const SideSheetHeaderActions: Story = {
  name: "Pattern — side sheet header actions",
  render: function SideSheetHeaderActionsPattern() {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Review queue
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            side="end"
            title={detailItems[index].name}
            description={`${index + 1} of ${detailItems.length}`}
            headerActions={
              <>
                <IconButton
                  size="sm"
                  role="ghost"
                  icon={<ChevronUp strokeWidth={2} />}
                  aria-label="Previous"
                  disabled={index === 0}
                  onClick={() => setIndex(index - 1)}
                />
                <IconButton
                  size="sm"
                  role="ghost"
                  icon={<ChevronDown strokeWidth={2} />}
                  aria-label="Next"
                  disabled={index === detailItems.length - 1}
                  onClick={() => setIndex(index + 1)}
                />
              </>
            }
          >
            <p>Detail for {detailItems[index].name}.</p>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`headerActions` sits before the close. Use IconButton size sm; give each an aria-label.",
        },
      },
    },
    headerActionsCode,
  ),
};

export const SideSheetLongScroll: Story = {
  name: "Side sheet — long scroll",
  parameters: { docs: { disable: true } },
  render: function SideSheetLongScrollExample() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button role="secondary" onClick={() => setOpen(true)}>
          Open long detail
        </Button>
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Content
            side="end"
            title="Field notes: Q4 studio update"
            description="Header and footer stay put; only the body scrolls."
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="outline" onClick={() => setOpen(false)}>
                  Deny
                </Button>
                <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                  Approve
                </Button>
              </div>
            }
          >
            <div className="flex flex-col gap-3 pb-4">
              {Array.from({ length: 24 }, (_, index) => (
                <Input key={index} label={`Reviewer note ${index + 1}`} />
              ))}
            </div>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
};

const deepLinkCode = `
import { TextLink, Sheet, Button, useSheetParam, withSheetParam, dialogFooterActionsClasses } from "@thewhatmatters/wmds";

interface ApprovalRow {
  id: string;
  name: string;
}

export function ApprovalList({ rows, initialUrl }: { rows: ApprovalRow[]; initialUrl?: string }) {
  const { open, id, onOpenChange } = useSheetParam("approval", { initialUrl });
  const row = rows.find((item) => item.id === id);

  return (
    <>
      <ul className="flex flex-col gap-2">
        {rows.map((item) => (
          <li key={item.id}>
            <TextLink
              href={withSheetParam(initialUrl ?? "/approvals", item.id, "approval")}
              onClick={(event) => {
                event.preventDefault();
                onOpenChange(true, item.id);
              }}
            >
              {item.name}
            </TextLink>
          </li>
        ))}
      </ul>
      <Sheet open={open && row != null} onOpenChange={(next) => onOpenChange(next)}>
        <Sheet.Content
          side="end"
          title={row?.name}
          description="Creator application"
          footer={
            <div className={dialogFooterActionsClasses}>
              <Button size="sm" role="primary" onClick={() => onOpenChange(false)}>
                Done
              </Button>
            </div>
          }
        >
          <p>Detail for {row?.name}.</p>
        </Sheet.Content>
      </Sheet>
    </>
  );
}
`;

export const SideSheetUrlDeepLink: Story = {
  name: "Pattern — side sheet URL deep link",
  render: function SideSheetUrlDeepLinkPattern() {
    const { open, id, onOpenChange } = useSheetParam("approval");
    const row = detailItems.find((item) => item.id === id);

    return (
      <>
        <ul className="flex flex-col gap-2">
          {detailItems.map((item) => (
            <li key={item.id}>
              <TextLink
                href={withSheetParam("/approvals", item.id, "approval")}
                onClick={(event) => {
                  event.preventDefault();
                  onOpenChange(true, item.id);
                }}
              >
                {item.name}
              </TextLink>
            </li>
          ))}
        </ul>
        <Sheet open={open && row != null} onOpenChange={(next) => onOpenChange(next)}>
          <Sheet.Content
            side="end"
            title={row?.name}
            description="Creator application"
            footer={
              <div className={dialogFooterActionsClasses}>
                <Button size="sm" role="primary" onClick={() => onOpenChange(false)}>
                  Done
                </Button>
              </div>
            }
          >
            <p>Detail for {row?.name}.</p>
          </Sheet.Content>
        </Sheet>
      </>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`useSheetParam(kind)` keeps the open sheet in `?sheet=<kind>&id=<id>`: opening pushes a history entry, closing replaces it, Back closes, and a shared link opens it on the first render. Pass `initialUrl` on the server so the first paint has the sheet open. Rows stay real links through `withSheetParam`.",
        },
      },
    },
    deepLinkCode,
  ),
};

export const SideSheetMobile: Story = {
  name: "Side sheet — mobile 390",
  render: function SideSheetMobileExample() {
    const [open, setOpen] = useState(true);

    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <Sheet.Content
          side="end"
          title="Maya Chen"
          description="Creator application, waiting 3 days"
          headerActions={
            <IconButton
              size="sm"
              role="ghost"
              icon={<ChevronDown strokeWidth={2} />}
              aria-label="Next"
            />
          }
          footer={
            <div className={dialogFooterActionsClasses}>
              <Button size="sm" role="outline" onClick={() => setOpen(false)}>
                Deny
              </Button>
              <Button size="sm" role="primary" onClick={() => setOpen(false)}>
                Approve
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-3 pb-4">
            {Array.from({ length: 16 }, (_, index) => (
              <Input key={index} label={`Reviewer note ${index + 1}`} />
            ))}
          </div>
        </Sheet.Content>
      </Sheet>
    );
  },
  ...lockedViewportStory("mobile"),
};
