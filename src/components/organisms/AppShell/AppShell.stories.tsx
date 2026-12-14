import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, useSyncExternalStore } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ChartColumn, Download, FileText, FolderOpen, LayoutDashboard, Megaphone, Settings, Users } from "lucide-react";
import { Avatar } from "../../atoms/Avatar/Avatar";
import { Badge } from "../../atoms/Badge/Badge";
import { Button } from "../../atoms/Button/Button";
import { Card, cardLayoutBodyOccupantInsetXClasses, cardLayoutBodyOccupantPadYClasses, cardTitleClasses } from "../../molecules/Card/Card";
import { DescriptionList } from "../../molecules/DescriptionList/DescriptionList";
import {
  commitDisplayTheme,
  DisplayControls,
  readDisplayTheme,
  subscribeDisplayTheme,
  type DisplayControlThemeMode,
} from "../../molecules/DisplayControls/DisplayControls";
import { NavList, type NavListSectionDef } from "../../molecules/NavList/NavList";
import { Stat } from "../../molecules/Stat/Stat";
import { TaskRows, type TaskRowsColumn } from "../../molecules/TaskRows/TaskRows";
import { lockedViewportStory } from "../../../lib/viewports";
import { storyMetaDocsDefaults, withStoryCopySource } from "../../../lib/storyCopySource";
import { CopyField } from "../../molecules/CopyField/CopyField";
import { KitStrip } from "../../molecules/StickyHeader/StickyHeader.stories";
import { SharePopover } from "../Popover/Popover.stories";
import { Tab } from "../Tab/Tab";
import { AppShell, type AppShellAsideMode, type AppShellHeight, type AppShellMenuButton } from "./AppShell";

const sections: NavListSectionDef[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard strokeWidth={1.75} /> },
      { id: "campaigns", label: "Campaigns", icon: <Megaphone strokeWidth={1.75} />, count: 12 },
      { id: "creators", label: "Creators", icon: <Users strokeWidth={1.75} /> },
      { id: "reports", label: "Reports", icon: <ChartColumn strokeWidth={1.75} /> },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "library", label: "Library", icon: <FolderOpen strokeWidth={1.75} /> },
      { id: "invoices", label: "Invoices", icon: <FileText strokeWidth={1.75} /> },
      { id: "settings", label: "Settings", icon: <Settings strokeWidth={1.75} /> },
    ],
  },
];

const columns: TaskRowsColumn[] = [
  { id: "title", header: "Campaign" },
  { id: "waiting", header: "Waiting on you" },
  { id: "metric", header: "Live posts", align: "end" },
];

const wellClasses = [
  "flex flex-col",
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantInsetXClasses,
].join(" ");

function themeServerSnapshot(): DisplayControlThemeMode {
  return "auto";
}

export interface PortalDashboardProps {
  defaultSidebarOpen?: boolean;
  defaultAsideOpen?: boolean;
  asideMode?: AppShellAsideMode;
  menuButton?: AppShellMenuButton;
  title?: string;
  toolbar?: ReactNode;
  asideFooter?: ReactNode;
  insetBelowLg?: boolean;
}

export function PortalDashboard({
  defaultSidebarOpen = true,
  defaultAsideOpen = false,
  asideMode,
  menuButton,
  title = "Dashboard",
  toolbar,
  asideFooter,
  insetBelowLg,
}: PortalDashboardProps) {
  const [activeId, setActiveId] = useState("dashboard");
  const [asideOpen, setAsideOpen] = useState(defaultAsideOpen);
  const theme = useSyncExternalStore(subscribeDisplayTheme, readDisplayTheme, themeServerSnapshot);

  return (
    <AppShell
      title={title}
      defaultSidebarOpen={defaultSidebarOpen}
      asideOpen={asideOpen}
      onAsideOpenChange={setAsideOpen}
      asideMode={asideMode}
      toolbar={toolbar}
      asideFooter={asideFooter}
      insetBelowLg={insetBelowLg}
      menuButton={menuButton}
      labels={menuButton === "label" || menuButton === "picker" ? { menu: "Portal" } : undefined}
      asideTitle="Stir in strength"
      asideDescription="Campaign details"
      brand={
        <>
          <Avatar name="WhatMatters" size="sm" />
          <span className="type-label text-fg">WhatMatters</span>
        </>
      }
      sidebar={
        <NavList
          aria-label="Portal"
          className="w-full"
          sections={sections}
          activeId={activeId}
          onSelect={setActiveId}
        />
      }
      sidebarFooter={
        <div className="flex items-center justify-between gap-3">
          <span className="type-label">Appearance</span>
          <DisplayControls
            controls="theme"
            aria-label="Appearance"
            theme={theme}
            onThemeChange={commitDisplayTheme}
          />
        </div>
      }
      header={
        <>
          <Button role="secondary" size="sm" icon={<Download strokeWidth={2} />} className="max-sm:!hidden">
            Export
          </Button>
          <Button role="primary" size="sm" onClick={() => setAsideOpen(true)}>
            Details
          </Button>
        </>
      }
      aside={
        <DescriptionList rule="dotted">
          <DescriptionList.Item name="Status">
            <Badge status="success" dot>Active · day 41</Badge>
          </DescriptionList.Item>
          <DescriptionList.Item name="Creators">22</DescriptionList.Item>
          <DescriptionList.Item name="Waiting">4 over 5 days</DescriptionList.Item>
          <DescriptionList.Item name="Live posts">49</DescriptionList.Item>
        </DescriptionList>
      }
    >
      <div className="grid gap-6">
        <Stat.Group aria-label="Key figures" columns={4}>
          <Stat label="Live posts" value="49" trend={{ value: "+12.5%", direction: "up" }} context="vs 43 last month" />
          <Stat label="Creators" value="128" trend={{ value: "+4.1%", direction: "up" }} context="vs 123 last month" />
          <Stat label="Reach" value="256K" trend={{ value: "-1.2%", direction: "down" }} context="vs 259K last month" />
          <Stat label="Waiting on you" value="26" trend={{ value: "0%", direction: "neutral" }} context="across 3 campaigns" />
        </Stat.Group>
        <section aria-labelledby="needs-you-heading">
          <Card>
            <Card.Header start={<h2 id="needs-you-heading" className={cardTitleClasses}>Campaigns that need you</h2>} />
            <Card.Body>
              <div className={wellClasses}>
                <TaskRows variant="table" columns={columns} empty="Nothing waiting">
                  <TaskRows.Row
                    title="Stir in strength"
                    href="/campaigns/stir"
                    status={{ tone: "success", label: "Active · day 41" }}
                    waiting={{ label: "22 creators", detail: "4 waiting over 5 days" }}
                    metric={{ value: "49", detail: "12 this week" }}
                  />
                  <TaskRows.Row
                    title="Healthier every day"
                    href="/campaigns/healthier"
                    status={{ tone: "warning", label: "Open · 2d" }}
                    waiting={{ label: "4 creators", detail: "all within 48h target" }}
                    metric={{ value: "10", detail: "2 this week" }}
                  />
                  <TaskRows.Row
                    title="Summer launch"
                    href="/campaigns/summer"
                    status={{ tone: "destructive", label: "Paused · 9d" }}
                    waiting={{ label: "9 creators", detail: "brief needs approval" }}
                    metric={{ value: "3", detail: "none this week" }}
                  />
                </TaskRows>
              </div>
            </Card.Body>
          </Card>
        </section>
      </div>
    </AppShell>
  );
}

/** The overlay fades in over the medium tier; the accessibility check waits for the end of it. */
async function settleOverlay() {
  await waitFor(() => expect(document.body.querySelector('[role="dialog"]')).not.toBeNull());
  await new Promise((resolve) => setTimeout(resolve, 800));
}

const meta = {
  title: "Components/AppShell",
  component: AppShell,
  tags: ["autodocs"],
  excludeStories: ["KitRailPage"],
  ...storyMetaDocsDefaults(),
  parameters: {
    wmdsLayout: "fullscreen",
    docs: {
      description: {
        component: `
## Usage

App chrome for a signed-in product: a **sidebar** on the page background and the page as an inset, raised surface with a **title bar**. It composes **NavList** (the sidebar), **PageHeader** \`variant="app"\` (the title bar), **Sheet** (the sidebar below \`lg\`), and **Panel** (the aside). It adds no color, radius, or shadow of its own — the surface uses the **Card** shell radius and \`shadow-soft-card\`.

| Part | Prop or slot | Composes |
|------|--------------|----------|
| Brand row | \`brand\` / **AppShell.Brand** | A 56px band — the same token as the title bar, so their bottom edges align |
| Sidebar | \`sidebar\` / **AppShell.Sidebar** | **NavList** with \`className="w-full"\`, scrolls |
| Sidebar footer | \`sidebarFooter\` / **AppShell.SidebarFooter** | Pinned under the nav — **DisplayControls** \`controls="theme"\` |
| Title bar | \`title\`, \`header\` / **AppShell.Header** | **PageHeader** \`variant="app"\` — \`h1\`, the toggle, and trailing controls |
| Aside | \`aside\` / **AppShell.Aside**, \`asideTitle\`, \`asideMode\` | **Panel** \`side="end"\` — non-blocking; \`asideMode="docked"\`: a column beside the page from \`lg\` |
| Page | \`children\` | Scrolls inside \`main\` |

## Anatomy

\`\`\`
AppShell
├── sidebar column (lg+)      brand row · NavList (scrolls) · footer — on bg-body
├── surface                   rounded, shadow-soft-card, 8px inset
│   ├── PageHeader app        PanelLeft toggle · h1 · header
│   └── main                  children
├── Sheet side="start"        the sidebar below lg
└── Panel side="end"          aside
\`\`\`

## Best practices

- **Do** pass a **NavList** with \`aria-label\` — it is the navigation landmark. The title bar is the \`banner\`; the page is \`main\`.
- **Do** keep the toggle: it collapses the sidebar from \`lg\` and opens the **Sheet** below it. **Ctrl** / **⌘** + **B** does the same. Focus inside a collapsing sidebar returns to the toggle.
- **Do** own the aside state (\`asideOpen\`, \`onAsideOpenChange\`) when a title-bar button opens it. **Panel** keeps the page interactive; Escape closes it and returns focus to that button.
- **Do** use \`useAppShell()\` in a child when it needs the shell's state.
- **Don't** put a second page \`h1\` in \`children\` — \`title\` is the \`h1\`.
- **Don't** re-theme the surface with \`className\` — it is layout only (height).
- **Don't** use it for marketing pages — that is **SiteNav**.

## Sidebar footer

\`sidebarFooter\` / **AppShell.SidebarFooter** is pinned to the bottom of the sidebar column and of the phone **Sheet**; the **NavList** above it scrolls on its own. Put a **DisplayControls** \`controls="theme"\` switch there (**Pattern — portal dashboard**) and it stays visible at 1440×900 and on a phone. The slot adds only the brand row's 16px inset — no fill, border, or type. Using it does not close the phone menu.

## Mobile toggle name

Below \`lg\` the title-bar toggle is named **Menu** (\`labels.menu\`) and so is the **Sheet** it opens. Keep that name — find it in tests with \`getByRole("button", { name: "Menu" })\`. Translate it through \`labels\`; do not rename it. The desktop toggle is **Collapse sidebar** / **Expand sidebar**.

## Server rendering

**Which parts render on the server.** All of **AppShell** server-renders when it is imported from a client module: the sidebar column (brand row, **NavList**, \`sidebarFooter\`), the title bar with both toggles, and \`main\` with the page. The desktop and phone toggles are two buttons, one hidden by CSS per breakpoint, so the server HTML needs no viewport query. The phone **Sheet** and the aside **Panel** render nothing until they open (they portal on the client), so no dialog is in the server HTML. \`sidebarOpen\` and the aside state start from \`defaultSidebarOpen\` / \`defaultAsideOpen\`. **DisplayControls** renders its \`auto\` state on the server; \`useSyncExternalStore\` with a server snapshot of \`"auto"\` switches to the saved choice after hydration without a mismatch.

**What needs \`"use client"\`.** Every module in \`@thewhatmatters/wmds\` ships with the \`"use client"\` directive, so a Server Component can render the components but cannot call hooks or pass event handlers into them, and a non-component export (such as \`displayThemeNoFlashScript\`) is a client reference there, not its value. **AppShell** takes \`onSidebarOpenChange\`, \`onAsideOpenChange\`, **NavList** \`onSelect\`, and a **DisplayControls** \`onThemeChange\` — all functions — so the file that renders it is a \`"use client"\` module. Page content passed as \`children\` can stay a Server Component: a client component renders the server-rendered \`children\` it is given.

**The no-flash script goes in the head.** \`displayThemeNoFlashScript\` sets or clears \`data-theme\` on \`<html>\` before first paint. Render it in \`<head>\` before the stylesheet, from a client module that renders the \`<script>\` (below), and put \`suppressHydrationWarning\` on \`<html>\` because the script changes its attributes.

**Next.js App Router.**

\`\`\`tsx
// app/theme-script.tsx — a client module: the package's exports are client references on the server
"use client";

import { displayThemeNoFlashScript } from "@thewhatmatters/wmds";

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: displayThemeNoFlashScript }} />;
}
\`\`\`

\`\`\`tsx
// app/layout.tsx — a Server Component
import "@thewhatmatters/wmds/styles.css";
import type { ReactNode } from "react";
import { ThemeScript } from "./theme-script";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
\`\`\`

\`\`\`tsx
// app/(portal)/portal-shell.tsx — the client boundary
"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import {
  AppShell,
  DisplayControls,
  NavList,
  commitDisplayTheme,
  readDisplayTheme,
  subscribeDisplayTheme,
  type DisplayControlThemeMode,
} from "@thewhatmatters/wmds";

function themeServerSnapshot(): DisplayControlThemeMode {
  return "auto";
}

export function PortalShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const theme = useSyncExternalStore(subscribeDisplayTheme, readDisplayTheme, themeServerSnapshot);

  return (
    <AppShell
      title="Dashboard"
      sidebar={
        <NavList
          aria-label="Portal"
          className="w-full"
          activeId={pathname}
          sections={[{ items: [{ id: "/", label: "Dashboard", href: "/" }] }]}
        />
      }
      sidebarFooter={
        <DisplayControls controls="theme" aria-label="Appearance" theme={theme} onThemeChange={commitDisplayTheme} />
      }
    >
      {children}
    </AppShell>
  );
}
\`\`\`

\`\`\`tsx
// app/(portal)/layout.tsx — a Server Component; its pages stay Server Components
import type { ReactNode } from "react";
import { PortalShell } from "./portal-shell";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <PortalShell>{children}</PortalShell>;
}
\`\`\`

## For agents building UIs

Copy **Pattern — portal dashboard**. The states below reuse the same page: **State — collapsed**, **State — aside open**, **State — phone**, and **State — phone menu open**.
        `.trim(),
      },
    },
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof AppShell>;

export const PortalDashboardPattern: Story = {
  name: "Pattern — portal dashboard",
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "A WhatMatters portal page — brand row, grouped **NavList**, key figures as **Stat** tiles, and a campaigns table in a **Card**. The toggle in the title bar collapses the sidebar; Details opens the aside.",
        },
      },
    },
    `"use client";

import { useState, useSyncExternalStore } from "react";
import { ChartColumn, Download, FileText, FolderOpen, LayoutDashboard, Megaphone, Settings, Users } from "lucide-react";
import {
  AppShell,
  Avatar,
  Badge,
  Button,
  Card,
  DescriptionList,
  DisplayControls,
  NavList,
  Stat,
  TaskRows,
  commitDisplayTheme,
  readDisplayTheme,
  subscribeDisplayTheme,
  cardLayoutBodyOccupantInsetXClasses,
  cardLayoutBodyOccupantPadYClasses,
  cardTitleClasses,
  type DisplayControlThemeMode,
  type NavListSectionDef,
  type TaskRowsColumn,
} from "@thewhatmatters/wmds";

const sections: NavListSectionDef[] = [
  {
    items: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard strokeWidth={1.75} /> },
      { id: "campaigns", label: "Campaigns", icon: <Megaphone strokeWidth={1.75} />, count: 12 },
      { id: "creators", label: "Creators", icon: <Users strokeWidth={1.75} /> },
      { id: "reports", label: "Reports", icon: <ChartColumn strokeWidth={1.75} /> },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "library", label: "Library", icon: <FolderOpen strokeWidth={1.75} /> },
      { id: "invoices", label: "Invoices", icon: <FileText strokeWidth={1.75} /> },
      { id: "settings", label: "Settings", icon: <Settings strokeWidth={1.75} /> },
    ],
  },
];

const columns: TaskRowsColumn[] = [
  { id: "title", header: "Campaign" },
  { id: "waiting", header: "Waiting on you" },
  { id: "metric", header: "Live posts", align: "end" },
];

const wellClasses = [
  "flex flex-col",
  cardLayoutBodyOccupantPadYClasses,
  cardLayoutBodyOccupantInsetXClasses,
].join(" ");

function themeServerSnapshot(): DisplayControlThemeMode {
  return "auto";
}

interface PortalDashboardProps {
  defaultSidebarOpen?: boolean;
  defaultAsideOpen?: boolean;
}

export function PortalDashboard({
  defaultSidebarOpen = true,
  defaultAsideOpen = false,
}: PortalDashboardProps) {
  const [activeId, setActiveId] = useState("dashboard");
  const [asideOpen, setAsideOpen] = useState(defaultAsideOpen);
  const theme = useSyncExternalStore(subscribeDisplayTheme, readDisplayTheme, themeServerSnapshot);

  return (
    <AppShell
      title="Dashboard"
      defaultSidebarOpen={defaultSidebarOpen}
      asideOpen={asideOpen}
      onAsideOpenChange={setAsideOpen}
      asideTitle="Stir in strength"
      asideDescription="Campaign details"
      brand={
        <>
          <Avatar name="WhatMatters" size="sm" />
          <span className="type-label text-fg">WhatMatters</span>
        </>
      }
      sidebar={
        <NavList
          aria-label="Portal"
          className="w-full"
          sections={sections}
          activeId={activeId}
          onSelect={setActiveId}
        />
      }
      sidebarFooter={
        <div className="flex items-center justify-between gap-3">
          <span className="type-label">Appearance</span>
          <DisplayControls
            controls="theme"
            aria-label="Appearance"
            theme={theme}
            onThemeChange={commitDisplayTheme}
          />
        </div>
      }
      header={
        <>
          <Button role="secondary" size="sm" icon={<Download strokeWidth={2} />} className="max-sm:!hidden">
            Export
          </Button>
          <Button role="primary" size="sm" onClick={() => setAsideOpen(true)}>
            Details
          </Button>
        </>
      }
      aside={
        <DescriptionList rule="dotted">
          <DescriptionList.Item name="Status">
            <Badge status="success" dot>Active · day 41</Badge>
          </DescriptionList.Item>
          <DescriptionList.Item name="Creators">22</DescriptionList.Item>
          <DescriptionList.Item name="Waiting">4 over 5 days</DescriptionList.Item>
          <DescriptionList.Item name="Live posts">49</DescriptionList.Item>
        </DescriptionList>
      }
    >
      <div className="grid gap-6">
        <Stat.Group aria-label="Key figures" columns={4}>
          <Stat label="Live posts" value="49" trend={{ value: "+12.5%", direction: "up" }} context="vs 43 last month" />
          <Stat label="Creators" value="128" trend={{ value: "+4.1%", direction: "up" }} context="vs 123 last month" />
          <Stat label="Reach" value="256K" trend={{ value: "-1.2%", direction: "down" }} context="vs 259K last month" />
          <Stat label="Waiting on you" value="26" trend={{ value: "0%", direction: "neutral" }} context="across 3 campaigns" />
        </Stat.Group>
        <section aria-labelledby="needs-you-heading">
          <Card>
            <Card.Header start={<h2 id="needs-you-heading" className={cardTitleClasses}>Campaigns that need you</h2>} />
            <Card.Body>
              <div className={wellClasses}>
                <TaskRows variant="table" columns={columns} empty="Nothing waiting">
                  <TaskRows.Row
                    title="Stir in strength"
                    href="/campaigns/stir"
                    status={{ tone: "success", label: "Active · day 41" }}
                    waiting={{ label: "22 creators", detail: "4 waiting over 5 days" }}
                    metric={{ value: "49", detail: "12 this week" }}
                  />
                  <TaskRows.Row
                    title="Healthier every day"
                    href="/campaigns/healthier"
                    status={{ tone: "warning", label: "Open · 2d" }}
                    waiting={{ label: "4 creators", detail: "all within 48h target" }}
                    metric={{ value: "10", detail: "2 this week" }}
                  />
                  <TaskRows.Row
                    title="Summer launch"
                    href="/campaigns/summer"
                    status={{ tone: "destructive", label: "Paused · 9d" }}
                    waiting={{ label: "9 creators", detail: "brief needs approval" }}
                    metric={{ value: "3", detail: "none this week" }}
                  />
                </TaskRows>
              </div>
            </Card.Body>
          </Card>
        </section>
      </div>
    </AppShell>
  );
}
`,
  ),
  render: () => <PortalDashboard />,
};

export const Collapsed: Story = {
  name: "State — collapsed",
  parameters: {
    docs: { description: { story: "`sidebarOpen` false — the surface takes the full width and the toggle expands it." } },
  },
  render: () => <PortalDashboard defaultSidebarOpen={false} />,
};

export const AsideOpen: Story = {
  name: "State — aside open",
  parameters: {
    docs: { description: { story: "The aside is a **Panel** on the end edge. The page behind it stays interactive." } },
  },
  render: () => <PortalDashboard defaultAsideOpen />,
  play: async () => {
    await settleOverlay();
  },
};

export const AsideInset: Story = {
  name: "State — aside inset, with a toolbar",
  parameters: {
    docs: {
      description: {
        story:
          "`asideMode=\"inset\"`: from `lg` the aside is a raised card floating inside the page surface, under the title bar and the `toolbar` band, 12px from the end and bottom edges; the page narrows beside it and is never covered. Its header is the title bar's 56px band, and `asideFooter` stays pinned under the scrolling body. Put the button that opens it at the end of the toolbar, right above it. Below `lg` it's the overlay **Panel**.",
      },
    },
  },
  render: () => (
    <PortalDashboard
      asideMode="inset"
      toolbar={<div className="flex items-center justify-end px-4 py-3"><span className="type-label">View toolbar</span></div>}
      asideFooter={
        <div className="flex w-full flex-col gap-3">
          <Button role="secondary" width="fill">Copy link</Button>
          <Button role="secondary" width="fill">Archive campaign</Button>
        </div>
      }
    />
  ),
  play: async ({ canvas }) => {
    const main = canvas.getByRole("main");
    const fullWidth = main.offsetWidth;
    await userEvent.click(canvas.getByRole("button", { name: "Details" }));
    const aside = await canvas.findByRole("complementary", { name: "Stir in strength" });
    expect(canvas.queryByRole("dialog")).toBeNull();
    // Inside the page surface, under the toolbar band, beside the narrowed page.
    const toolbar = canvas.getByText("View toolbar");
    await waitFor(() => expect(main.offsetWidth).toBeLessThan(fullWidth - 200));
    expect(aside.getBoundingClientRect().left).toBeGreaterThanOrEqual(main.getBoundingClientRect().right);
    expect(aside.getBoundingClientRect().top).toBeGreaterThan(toolbar.getBoundingClientRect().bottom);
    const surface = main.closest("[class*='shadow-soft-card']") as HTMLElement;
    expect(surface.contains(aside)).toBe(true);
    const gap = surface.getBoundingClientRect().right - aside.getBoundingClientRect().right;
    expect(Math.round(gap)).toBe(12);
    // The header is the title bar's 56px band.
    const heading = aside.querySelector("h2") as HTMLElement;
    const header = heading.closest("[role='presentation']") as HTMLElement;
    expect(header.offsetHeight).toBe(56);
    // asideFooter is pinned: outside the scrolling body, inside the card's bottom edge.
    const archive = canvas.getByRole("button", { name: "Archive campaign" });
    const footer = archive.closest("footer") as HTMLElement;
    expect(aside.contains(footer)).toBe(true);
    expect(footer.previousElementSibling?.className).toContain("overflow-y-auto");
    expect(archive.getBoundingClientRect().bottom).toBeLessThanOrEqual(aside.getBoundingClientRect().bottom);
  },
};

export const AsideDocked: Story = {
  name: "State — aside docked",
  parameters: {
    docs: {
      description: {
        story:
          "`asideMode=\"docked\"`: from `lg` the aside is a column beside the page, which narrows to make room, so you can watch the page while you use its controls. Escape or Close returns focus to the button that opened it. Below `lg` it's the overlay **Panel**.",
      },
    },
  },
  render: () => <PortalDashboard asideMode="docked" />,
  play: async ({ canvas }) => {
    const main = canvas.getByRole("main");
    const fullWidth = main.offsetWidth;
    const details = canvas.getByRole("button", { name: "Details" });
    await userEvent.click(details);
    const aside = await canvas.findByRole("complementary", { name: "Stir in strength" });
    // Docked, not an overlay: no dialog, and the page narrowed beside it.
    expect(canvas.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(main.offsetWidth).toBeLessThan(fullWidth - 200));
    expect(aside.getBoundingClientRect().left).toBeGreaterThanOrEqual(main.getBoundingClientRect().right);
    // Escape from inside closes it and gives focus back to Details.
    await userEvent.click(canvas.getByRole("button", { name: "Close panel" }));
    await waitFor(() => expect(canvas.queryByRole("complementary", { name: "Stir in strength" })).toBeNull());
    expect(details).toHaveFocus();
    await userEvent.click(details);
    const reopened = await canvas.findByRole("complementary", { name: "Stir in strength" });
    reopened.querySelector<HTMLElement>("button")?.focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("complementary")).toBeNull());
    expect(details).toHaveFocus();
    await userEvent.click(details);
    await canvas.findByRole("complementary", { name: "Stir in strength" });
  },
};

export const PhoneLabelledMenu: Story = {
  name: "State — phone, labelled menu",
  ...lockedViewportStory("mobile"),
  parameters: {
    ...lockedViewportStory("mobile").parameters,
    docs: {
      ...lockedViewportStory("mobile").parameters.docs,
      description: {
        story:
          "`menuButton=\"label\"`: the phone menu button shows `labels.menu` beside the icon (here \"Portal\"), for when the glyph alone wouldn't say what the menu holds. A long title ends in an ellipsis instead of wrapping.",
      },
    },
  },
  render: () => <PortalDashboard menuButton="label" />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Portal" });
    expect(button).toHaveTextContent("Portal");
    await userEvent.click(button);
    await settleOverlay();
    // The Sheet portals to the body, outside the story root.
    expect(await within(document.body).findByRole("dialog", { name: "Portal" })).toBeVisible();
  },
};

export const PhonePicker: Story = {
  name: "State — phone, page picker",
  ...lockedViewportStory("mobile"),
  parameters: {
    ...lockedViewportStory("mobile").parameters,
    docs: {
      ...lockedViewportStory("mobile").parameters.docs,
      description: {
        story:
          "`menuButton=\"picker\"`: on phones the menu button carries the current page (`title`) with a chevron, in place of the title, so a long name isn't cut to one word. The `h1` stays in the page for screen readers.",
      },
    },
  },
  render: () => <PortalDashboard menuButton="picker" title="Campaign performance — Stir in strength" />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Portal: Campaign performance — Stir in strength" });
    expect(button).toHaveTextContent("Campaign performance");
    // The chevron is a plain glyph on the ghost button, not a filled square.
    const chevron = button.querySelector("svg.lucide-chevron-down");
    expect(chevron).not.toBeNull();
    expect(getComputedStyle(chevron!.parentElement!).backgroundColor).toBe(getComputedStyle(button).backgroundColor);
    // One line: the chevron sits beside the name, and the button keeps its single-row height.
    const name = chevron!.previousElementSibling as HTMLElement;
    expect(Math.abs(chevron!.getBoundingClientRect().top + chevron!.getBoundingClientRect().height / 2 - (name.getBoundingClientRect().top + name.getBoundingClientRect().height / 2))).toBeLessThan(4);
    expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth + 1);
    // A long name ends in an ellipsis instead of pushing the chevron off.
    expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    // The h1 is still the page's heading, visually hidden below lg.
    const heading = canvas.getByRole("heading", { level: 1, name: "Campaign performance — Stir in strength" });
    expect(heading.className).toContain("max-lg:sr-only");
    await userEvent.click(button);
    await settleOverlay();
    expect(await within(document.body).findByRole("dialog", { name: "Portal" })).toBeVisible();
  },
};

export const Phone: Story = {
  name: "State — phone",
  render: () => <PortalDashboard />,
  ...lockedViewportStory("mobile"),
};

export const PhoneMenuOpen: Story = {
  name: "State — phone menu open",
  render: () => <PortalDashboard />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Menu" }));
    await settleOverlay();
  },
  ...lockedViewportStory("mobile"),
};

export interface KitRailPageProps {
  name?: string;
  address?: string;
  height?: AppShellHeight;
  insetBelowLg?: boolean;
}

const kitTabs = [
  { value: "today", label: "Today" },
  { value: "insights", label: "Insights" },
  { value: "pitches", label: "Pitches", pro: true },
];

/** A content rail beside an app page — the rail is the product's subject; the page is the private side. */
export function KitRailPage({ name = "Maya Chen", address = "https://kit.example/maya", height, insetBelowLg }: KitRailPageProps) {
  const [view, setView] = useState("today");
  const current = kitTabs.find((tab) => tab.value === view) ?? kitTabs[0]!;

  return (
    <AppShell
      height={height}
      insetBelowLg={insetBelowLg}
      labels={{ rail: "Your kit" }}
      rail={
        <div className="flex min-h-full flex-col gap-6 px-6 py-5">
          <div className="flex items-center gap-2">
            <Avatar name="Kit" size="sm" />
            <span className="type-label text-fg">Kit</span>
            <Badge size="sm" emphasis="outline" mono className="ms-auto">
              Free plan
            </Badge>
          </div>
          <Card variant="outlined" padding="md">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={name} size="lg" />
                <div className="min-w-0">
                  <p className="type-heading-3 m-0 truncate text-fg">{name}</p>
                  <p className="type-supporting m-0 truncate">Food · Lisbon</p>
                </div>
              </div>
              <Badge status="success" dot className="self-start">
                Live
              </Badge>
              <p className="type-body m-0 text-fg">Weeknight recipes for people who cook after work.</p>
            </div>
          </Card>
          <CopyField label="Kit link" value={address} copyLabel="Copy link" />
          <div className="grid grid-cols-3 gap-2">
            <SharePopover address={address} />
            <Button role="secondary" size="md" external render={<a href={address} />}>
              Open
            </Button>
            <Button role="secondary" size="md">
              Edit
            </Button>
          </div>
          <p className="type-supporting m-0">Look: Paper · 12 copies · last copied Tue 14:02</p>
          <div className="mt-auto">
            <Button layout="row" role="ghost">
              Account
            </Button>
          </div>
        </div>
      }
      railStrip={<KitStrip name={name} address={address.replace("https://", "")} state={view === "today" ? undefined : "collapsed"} />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <h1 className="type-heading-3 m-0 text-muted">{current.label}</h1>
          <Tab.Group aria-label="Your kit pages" value={view} onValueChange={setView}>
            {kitTabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                panelId="kit-panel"
                end={
                  tab.pro ? (
                    <Badge size="sm" emphasis="outline" mono>
                      Pro
                    </Badge>
                  ) : undefined
                }
              >
                {tab.label}
              </Tab>
            ))}
          </Tab.Group>
        </div>
        <section id="kit-panel" role="tabpanel" aria-label={current.label} className="flex flex-col gap-6">
          <Stat.Group aria-label="This week" columns={2}>
            <Stat label="Followers" value="48.2K" trend={{ value: "+1.4%", direction: "up" }} />
            <Stat label="Engagement" value="4.1%" trend={{ value: "+0.3%", direction: "up" }} />
            <Stat label="Kit opens" value="31" trend={{ value: "+6", direction: "up" }} />
            <Stat label="Pitches sent" value="4" trend={{ value: "0", direction: "flat" }} />
          </Stat.Group>
          {Array.from({ length: 8 }, (_, index) => (
            <p key={index} className="type-body m-0 text-muted">
              Week {index + 1}: three posts, two brands opened your kit, one asked for rates.
            </p>
          ))}
        </section>
      </div>
    </AppShell>
  );
}

export const KitRailPattern: Story = {
  name: "Pattern — kit rail",
  render: () => (
    <div className="h-[800px]">
      <KitRailPage />
    </div>
  ),
  parameters: withStoryCopySource(
    {
      docs: {
        description: {
          story:
            "No title bar: a 440px content **rail** on the page background beside the page. Below `lg` the rail gives way to a **StickyHeader** strip that collapses as the page scrolls (and stays collapsed on every tab but Today). Share is a **Popover** that becomes a bottom **Sheet** on a phone. The skip link jumps past the rail to the page.",
        },
      },
    },
    `"use client";

import { useState } from "react";
import { Copy, Mail, QrCode, Share } from "lucide-react";
import {
  AppShell,
  Avatar,
  Badge,
  Button,
  Card,
  CopyField,
  IconButton,
  Popover,
  Stat,
  StickyHeader,
  Tab,
} from "@thewhatmatters/wmds";

const kitTabs = [
  { value: "today", label: "Today" },
  { value: "insights", label: "Insights" },
  { value: "pitches", label: "Pitches", pro: true },
];

function SharePopover({ address }: { address: string }) {
  return (
    <Popover phone="sheet">
      <Popover.Trigger
        render={
          <Button role="secondary" size="md" icon={<Share strokeWidth={2} />}>
            Share
          </Button>
        }
      />
      <Popover.Content title="Share your kit" description="Anyone with the link sees your live kit.">
        <div className="flex flex-col gap-3">
          <CopyField label="Kit link" value={address} copyLabel="Copy link" />
          <div className="grid gap-2">
            <Button
              role="outline"
              emphasis="quiet"
              align="start"
              icon={<Mail strokeWidth={2} />}
              render={<a href={"mailto:?body=" + encodeURIComponent(address)} />}
            >
              Send by email
            </Button>
            <Button role="outline" emphasis="quiet" align="start" icon={<QrCode strokeWidth={2} />}>
              Show a QR code
            </Button>
          </div>
        </div>
      </Popover.Content>
    </Popover>
  );
}

function KitStrip({ name, address, collapsed }: { name: string; address: string; collapsed: boolean }) {
  return (
    <StickyHeader
      as="aside"
      aria-label="Your kit"
      state={collapsed ? "collapsed" : undefined}
      expanded={
        <div className="flex flex-col gap-4 px-4 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="type-heading-3 m-0 truncate text-fg">{name}&apos;s kit</p>
              <p className="type-supporting m-0 truncate">Live at {address}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button role="primary" size="md" icon={<Copy strokeWidth={2} />}>
              Copy kit link
            </Button>
            <Button role="secondary" size="md" icon={<Share strokeWidth={2} />}>
              Share
            </Button>
          </div>
        </div>
      }
      collapsed={
        <div className="flex w-full min-w-0 items-center gap-3 px-4">
          <Avatar name={name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="type-label m-0 truncate text-fg">{name}</p>
            <p className="type-supporting m-0 truncate">Live at {address}</p>
          </div>
          <IconButton role="ghost" size="md" icon={<Copy strokeWidth={2} />} aria-label="Copy kit link" />
          <IconButton role="ghost" size="md" icon={<Share strokeWidth={2} />} aria-label="Share" />
        </div>
      }
    />
  );
}

export interface KitRailPageProps {
  name: string;
  address: string;
}

export function KitRailPage({ name, address }: KitRailPageProps) {
  const [view, setView] = useState("today");
  const current = kitTabs.find((tab) => tab.value === view) ?? kitTabs[0];

  return (
    <AppShell
      height="viewport"
      labels={{ rail: "Your kit" }}
      rail={
        <div className="flex min-h-full flex-col gap-6 px-6 py-5">
          <div className="flex items-center gap-2">
            <Avatar name="Kit" size="sm" />
            <span className="type-label text-fg">Kit</span>
            <Badge size="sm" emphasis="outline" mono className="ms-auto">
              Free plan
            </Badge>
          </div>
          <Card variant="outlined" padding="md">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={name} size="lg" />
                <div className="min-w-0">
                  <p className="type-heading-3 m-0 truncate text-fg">{name}</p>
                  <p className="type-supporting m-0 truncate">Food · Lisbon</p>
                </div>
              </div>
              <Badge status="success" dot className="self-start">
                Live
              </Badge>
              <p className="type-body m-0 text-fg">Weeknight recipes for people who cook after work.</p>
            </div>
          </Card>
          <CopyField label="Kit link" value={address} copyLabel="Copy link" />
          <div className="grid grid-cols-3 gap-2">
            <SharePopover address={address} />
            <Button role="secondary" size="md" external render={<a href={address} />}>
              Open
            </Button>
            <Button role="secondary" size="md">
              Edit
            </Button>
          </div>
          <p className="type-supporting m-0">Look: Paper · 12 copies · last copied Tue 14:02</p>
          <div className="mt-auto">
            <Button layout="row" role="ghost">
              Account
            </Button>
          </div>
        </div>
      }
      railStrip={<KitStrip name={name} address={address.replace("https://", "")} collapsed={view !== "today"} />}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <h1 className="type-heading-3 m-0 text-muted">{current.label}</h1>
          <Tab.Group aria-label="Your kit pages" value={view} onValueChange={setView}>
            {kitTabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                panelId="kit-panel"
                end={
                  tab.pro ? (
                    <Badge size="sm" emphasis="outline" mono>
                      Pro
                    </Badge>
                  ) : undefined
                }
              >
                {tab.label}
              </Tab>
            ))}
          </Tab.Group>
        </div>
        <section id="kit-panel" role="tabpanel" aria-label={current.label} className="flex flex-col gap-6">
          <Stat.Group aria-label="This week" columns={2}>
            <Stat label="Followers" value="48.2K" trend={{ value: "+1.4%", direction: "up" }} />
            <Stat label="Engagement" value="4.1%" trend={{ value: "+0.3%", direction: "up" }} />
            <Stat label="Kit opens" value="31" trend={{ value: "+6", direction: "up" }} />
            <Stat label="Pitches sent" value="4" trend={{ value: "0", direction: "flat" }} />
          </Stat.Group>
        </section>
      </div>
    </AppShell>
  );
}`,
  ),
};

export const KitRailPhone: Story = {
  name: "State — kit rail, phone",
  // No sized wrapper: height="viewport" makes the shell the page, so the strip sticks in its own scroller.
  render: () => <KitRailPage height="viewport" />,
  ...lockedViewportStory("mobile"),
};

export const KitRailViewport: Story = {
  name: "State — kit rail, the whole page (height=\"viewport\")",
  render: () => <KitRailPage height="viewport" />,
  parameters: {
    docs: {
      description: {
        story:
          "`height=\"viewport\"` sizes the shell to the dynamic viewport with no wrapper, so the document never scrolls: the rail and the page each scroll on their own, and below `lg` the strip pins and collapses.",
      },
    },
  },
};

export const EdgeToEdgeBelowLg: Story = {
  name: "State — edge to edge below lg (insetBelowLg={false})",
  render: () => <KitRailPage height="viewport" insetBelowLg={false} />,
  ...lockedViewportStory("mobile"),
  parameters: {
    ...lockedViewportStory("mobile").parameters,
    docs: {
      ...lockedViewportStory("mobile").parameters.docs,
      description: {
        story:
          "`insetBelowLg={false}`: below `lg` the page has no 8px margin, radius or shadow, so the strip and the page meet both edges of the phone. From `lg` it is the inset card again. Works with or without a rail.",
      },
    },
  },
};
