// @thewhatmatters/wmds@0.5.0 · Pattern — kit rail
// Storybook: Components/AppShell → Pattern — kit rail (?path=/story/components-appshell--kit-rail-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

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
  { value: "history", label: "History" },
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
              render={<a href={`mailto:?body=${encodeURIComponent(address)}`} />}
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
      className="h-dvh"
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
}
