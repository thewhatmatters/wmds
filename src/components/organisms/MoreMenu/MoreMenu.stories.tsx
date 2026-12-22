import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Download, LogOut, Share2, SquareArrowOutUpRight, Trash2, UserRound } from "lucide-react";
import { storyCopySource, storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { ButtonIcon } from "../../atoms/Button/ButtonIcon";
import { Card, cardBodyTextClasses, cardSubtitleClasses, cardTitleClasses } from "../../molecules/Card/Card";
import { SegmentedControl } from "../../molecules/SegmentedControl/SegmentedControl";
import { iconButtonSizeForCluster } from "../../../lib/clusterScale";
import { MoreMenu } from "./MoreMenu";

const meta = {
  title: "Components/MoreMenu",
  component: MoreMenu,
  tags: ["autodocs"],
  ...storyMetaDocsDefaults(),
  argTypes: {
    items: { control: false },
    onAction: { control: false },
  },
  args: {
    "aria-label": "More actions",
    size: "sm",
    disabled: false,
  },
  parameters: {
    wmdsLayout: "centered",
    docs: {
      description: {
        component: `
## Usage

Kebab **IconButton** + floating **Dropdown** action menu — **Card.Header** \`end\` (right) slot, toolbars, row overflow. Never left-align the trigger.

| Pattern | Props |
|---------|--------|
| **Action menu** | \`items\` + \`onAction\` — stable \`id\` per row |
| **With icons** | \`items[].start\` — **ButtonIcon** + Lucide from stories |
| **Account menu** | \`avatar\` (the trigger is the person's **Avatar** in a 40px circle, 44px tap area on touch) + \`header\` (name and handle above the rows, not focusable) + link rows (\`href\`, \`newTab\`, or \`render\` for a router link) |
| **Card header cluster** | \`size="xs"\` beside **SegmentedControl** \`sm\`; \`size="sm"\` beside **Select** \`md\` |

Menu **right-aligns** to the trigger (\`align="end"\`) and clamps to the nearest **Card** shell (\`data-layout="shell"\`).

## Anatomy

- **Trigger** — **IconButton** \`role="ghost"\` + vertical kebab (built-in); retains its ghost hover surface while the menu is expanded
- **Menu** — **Dropdown.Menu** \`role="menu"\` — fixed position, **4px** below trigger
- **Row** — **Dropdown.Item** \`role="menuitem"\` — \`start\` | label | \`end\`; hover/keyboard \`active\` fill only (no selection check); a \`button\`, or a link with \`href\` / \`render\`
- **Header** (optional) — \`header.title\` and \`header.description\` above the rows under a hairline; one line each, truncated (the full text in \`title\`); the menu's \`aria-describedby\`, never a row
- **Avatar trigger** (optional) — \`avatar\` replaces the kebab: **Avatar** \`md\` (36px) in a 40px circle with the ghost hover halo; named by \`aria-label\` ("Account menu")

Keyboard: Enter, Space or ↓ opens on the first row, ↑ on the last; ↑ / ↓ / Home / End move; typing a letter jumps to the next row starting with it; Escape closes and returns focus to the trigger; Tab closes. Choosing a link row closes the menu and leaves focus to the navigation.

## Best practices

- **Do** use for secondary actions (export, share, remove) — not primary CTAs (**Button**).
- **Do** keep \`aria-label\` specific — "More market actions", not "Menu".
- **Do** pass icons in \`start\` via **ButtonIcon** — not raw Lucide in app TSX against the organism.
- **Do** mount the kebab in **Card.Header** \`end\` (right). \`end\` stays trailing when \`start\` is omitted — never left-align overflow actions.
- **Don't** use for single-select lists — **Select** or **SegmentedControl**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof MoreMenu>;

export default meta;
/** Stories that pass required props in their own JSX — args stay optional. */
type Story = StoryObj<typeof MoreMenu>;

const demoItems = [
  {
    id: "export",
    label: "Export",
    start: (
      <ButtonIcon size="sm">
        <Download strokeWidth={2} />
      </ButtonIcon>
    ),
  },
  {
    id: "share",
    label: "Share",
    start: (
      <ButtonIcon size="sm">
        <Share2 strokeWidth={2} />
      </ButtonIcon>
    ),
  },
  {
    id: "remove",
    label: "Remove",
    start: (
      <ButtonIcon size="sm">
        <Trash2 strokeWidth={2} />
      </ButtonIcon>
    ),
  },
] as const;

export const ActionMenu: Story = {
  name: "Pattern — action menu",
  parameters: {
    ...storyCopySource(`
import { Download, Share2 } from "lucide-react";
import { ButtonIcon, MoreMenu } from "@thewhatmatters/wmds";

export function MarketActions() {
  return (
    <MoreMenu
      aria-label="More market actions"
      size="sm"
      items={[
        {
          id: "export",
          label: "Export",
          start: (
            <ButtonIcon size="sm">
              <Download strokeWidth={2} />
            </ButtonIcon>
          ),
        },
        {
          id: "share",
          label: "Share",
          start: (
            <ButtonIcon size="sm">
              <Share2 strokeWidth={2} />
            </ButtonIcon>
          ),
        },
      ]}
      onAction={(id) => console.log(id)}
    />
  );
}
`),
  },
  render: () => (
    <MoreMenu
      aria-label="More market actions"
      items={[...demoItems.slice(0, 2)]}
      onAction={() => undefined}
    />
  ),
};

export const InCardHeader: Story = {
  name: "Pattern — Card header cluster",
  parameters: {
    ...storyCopySource(`
import { useState } from "react";
import { Download, Share2 } from "lucide-react";
import {
  ButtonIcon,
  Card,
  cardTitleClasses,
  cardSubtitleClasses,
  MoreMenu,
  SegmentedControl,
} from "@thewhatmatters/wmds";

export function MarketCardHeader() {
  const [view, setView] = useState("overview");

  return (
    <Card shape="rounded" className="max-w-lg">
      <Card.Header
        start={
          <>
            <h2 className={cardTitleClasses}>Texas Farmers&apos; Market at Mueller</h2>
            <p className={cardSubtitleClasses}>2006 Philomena St. · Austin, TX</p>
          </>
        }
        end={
          <>
            <SegmentedControl
              aria-label="Market detail view"
              size="sm"
              value={view}
              onValueChange={setView}
            >
              <SegmentedControl.Item value="overview">Overview</SegmentedControl.Item>
              <SegmentedControl.Item value="hours">Hours</SegmentedControl.Item>
            </SegmentedControl>
            <MoreMenu
              aria-label="More market actions"
              size="xs"
              items={[
                {
                  id: "export",
                  label: "Export",
                  start: (
                    <ButtonIcon size="sm">
                      <Download strokeWidth={2} />
                    </ButtonIcon>
                  ),
                },
                {
                  id: "share",
                  label: "Share",
                  start: (
                    <ButtonIcon size="sm">
                      <Share2 strokeWidth={2} />
                    </ButtonIcon>
                  ),
                },
              ]}
              onAction={(id) => console.log(id)}
            />
          </>
        }
      />
      <Card.Body>
        <p>Body follows selected view.</p>
      </Card.Body>
    </Card>
  );
}
`),
    wmdsLayout: "padded",
  },
  render: function CardHeaderDemo() {
    const [view, setView] = useState("overview");

    return (
      <Card shape="rounded" className="max-w-lg">
        <Card.Header
          start={
            <>
              <h2 className={cardTitleClasses}>Texas Farmers&apos; Market at Mueller</h2>
              <p className={cardSubtitleClasses}>2006 Philomena St. · Austin, TX</p>
            </>
          }
          end={
            <>
              <SegmentedControl
                aria-label="Market detail view"
                size="sm"
                value={view}
                onValueChange={setView}
              >
                <SegmentedControl.Item value="overview">Overview</SegmentedControl.Item>
                <SegmentedControl.Item value="hours">Hours</SegmentedControl.Item>
              </SegmentedControl>
              <MoreMenu
                aria-label="More market actions"
                size={iconButtonSizeForCluster("sm")}
                items={[...demoItems.slice(0, 2)]}
                onAction={() => undefined}
              />
            </>
          }
        />
        <Card.Body>
          <div className="flex min-h-24 items-center justify-center px-4 py-6">
            <p className={`${cardBodyTextClasses} text-muted`}>
              {view === "overview" ? "Overview content" : "Hours content"}
            </p>
          </div>
        </Card.Body>
      </Card>
    );
  },
};

const accountMenuSource = `
"use client";

import { LogOut, SquareArrowOutUpRight, UserRound } from "lucide-react";
import { ButtonIcon, MoreMenu } from "@thewhatmatters/wmds";

export interface AccountMenuProps {
  name: string;
  handle: string;
  /** The Instagram photo; without it the menu shows the initials. */
  photo?: string;
  /** The public kit's address. */
  kitHref: string;
  onSignOut: () => void;
}

export function AccountMenu({ name, handle, photo, kitHref, onSignOut }: AccountMenuProps) {
  return (
    <MoreMenu
      aria-label="Account menu"
      avatar={{ name, src: photo }}
      header={{ title: name, description: handle }}
      items={[
        {
          id: "account",
          label: "Account",
          href: "/account",
          start: (
            <ButtonIcon size="sm">
              <UserRound strokeWidth={2} />
            </ButtonIcon>
          ),
        },
        {
          id: "open-kit",
          label: "Open kit",
          href: kitHref,
          newTab: true,
          start: (
            <ButtonIcon size="sm">
              <SquareArrowOutUpRight strokeWidth={2} />
            </ButtonIcon>
          ),
        },
        {
          id: "sign-out",
          label: "Sign out",
          start: (
            <ButtonIcon size="sm">
              <LogOut strokeWidth={2} />
            </ButtonIcon>
          ),
        },
      ]}
      onAction={(id) => {
        if (id === "sign-out") onSignOut();
      }}
    />
  );
}
`;

function accountItems(kitHref: string) {
  return [
    {
      id: "account",
      label: "Account",
      href: "#account",
      start: (
        <ButtonIcon size="sm">
          <UserRound strokeWidth={2} />
        </ButtonIcon>
      ),
    },
    {
      id: "open-kit",
      label: "Open kit",
      href: kitHref,
      newTab: true,
      start: (
        <ButtonIcon size="sm">
          <SquareArrowOutUpRight strokeWidth={2} />
        </ButtonIcon>
      ),
    },
    {
      id: "sign-out",
      label: "Sign out",
      start: (
        <ButtonIcon size="sm">
          <LogOut strokeWidth={2} />
        </ButtonIcon>
      ),
    },
  ];
}

const sortMenuSource = `
import { MoreMenu } from "@thewhatmatters/wmds";

export interface SortOption {
  id: string;
  label: string;
}

export interface SortMenuProps {
  options: SortOption[];
  /** The id of the current sort. */
  value: string;
  onChange: (id: string) => void;
}

export function SortMenu({ options, value, onChange }: SortMenuProps) {
  const current = options.find((option) => option.id === value) ?? options[0];
  return (
    <MoreMenu
      aria-label="Sort posts"
      trigger="text"
      triggerAppearance="link"
      label={\`Sorted by \${current?.label ?? ""}\`}
      items={options.map((option) => ({
        id: option.id,
        label: option.label,
        selected: option.id === value,
      }))}
      onAction={onChange}
    />
  );
}
`;

interface SortOption {
  id: string;
  label: string;
}

interface SortMenuProps {
  options: SortOption[];
  /** The id of the current sort. */
  value: string;
  onChange: (id: string) => void;
}

function SortMenu({ options, value, onChange }: SortMenuProps) {
  const current = options.find((option) => option.id === value) ?? options[0];
  return (
    <MoreMenu
      aria-label="Sort posts"
      trigger="text"
      triggerAppearance="link"
      label={`Sorted by ${current?.label ?? ""}`}
      items={options.map((option) => ({
        id: option.id,
        label: option.label,
        selected: option.id === value,
      }))}
      onAction={onChange}
    />
  );
}

const sortOptions: SortOption[] = [
  { id: "reach", label: "Reach" },
  { id: "likes", label: "Likes" },
  { id: "saves", label: "Saves" },
  { id: "newest", label: "Newest" },
];

export const SortMenuPattern: Story = {
  name: "Pattern — sort menu with a text trigger",
  render: function SortMenuRender() {
    const [sort, setSort] = useState("reach");
    return (
      <div className="flex justify-end">
        <SortMenu options={sortOptions} value={sort} onChange={setSort} />
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`trigger=\"text\"` shows the choice in words — \"Sorted by Reach\". `triggerAppearance=\"link\"` (this pattern, a sort line over a list) is plain underlined words with no fill and no chevron; the default `pill` is a ghost **Button** with a chevron. Either is 44px tall (the tap target) with the focus ring, named by its visible `label`; `aria-label` names the menu (\"Sort posts\"). The menu is the kebab's: `role=\"menu\"`, arrow keys and type-ahead, Escape back to the trigger. `selected` on the current row draws its check, and the rows become `menuitemradio` with `aria-checked`, so the current sort is spoken.",
        },
      },
    },
    sortMenuSource,
  ),
};

export const TextTriggerAppearances: Story = {
  name: "Reference — text trigger appearances",
  render: function TextTriggerAppearancesRender() {
    const [sort, setSort] = useState("reach");
    const label = `Sorted by ${sortOptions.find((option) => option.id === sort)?.label ?? ""}`;
    const items = sortOptions.map((option) => ({ ...option, selected: option.id === sort }));
    return (
      <div className="flex flex-wrap items-center gap-8">
        <MoreMenu aria-label="Sort posts (link)" trigger="text" triggerAppearance="link" label={label} items={items} onAction={setSort} />
        <MoreMenu aria-label="Sort posts (pill)" trigger="text" label={label} items={items} onAction={setSort} />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: "`triggerAppearance=\"link\"` (underlined words, no fill, no chevron) beside the default `pill` (ghost pill with a chevron). Both are 44px tall and open the same menu.",
      },
    },
  },
};

export const AccountMenu: Story = {
  name: "Pattern — account menu",
  render: function AccountMenuRender() {
    const [last, setLast] = useState<string | null>(null);
    return (
      <div className="flex flex-col items-end gap-3">
        <MoreMenu
          aria-label="Account menu"
          avatar={{ name: "Noor Haddad" }}
          header={{ title: "Noor Haddad", description: "@noor.eats" }}
          items={accountItems("#kit")}
          onAction={setLast}
        />
        <p className={cardSubtitleClasses} aria-live="polite">
          {last == null ? "\u00a0" : `Chose ${last}`}
        </p>
      </div>
    );
  },
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "`avatar` makes the trigger the person's **Avatar** (photo or initials) in a 40px circle — 44px tap area on touch screens — named by `aria-label` (\"Account menu\"). `header` puts the name and handle above the rows: not focusable, not a row, read as the menu's description, truncated when long. Rows with `href` are links (`newTab` opens a new tab and says so; `render` takes the app's router link); a row without one is an action for `onAction`.",
        },
      },
    },
    accountMenuSource,
  ),
};

export const AccountMenuLongName: Story = {
  name: "Reference — account menu with a long name",
  render: () => (
    <MoreMenu
      aria-label="Account menu"
      avatar={{ name: "Maria Fernanda Gutiérrez-Castellanos de la Vega" }}
      header={{
        title: "Maria Fernanda Gutiérrez-Castellanos de la Vega",
        description: "@mariafernanda.cooks.everything.in.oaxaca.daily",
      }}
      items={accountItems("#kit")}
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "The menu grows to 288px for the header at most; a longer name or handle truncates (the full text is its `title`).",
      },
    },
  },
};
