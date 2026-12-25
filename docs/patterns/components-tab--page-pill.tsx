// @thewhatmatters/wmds@0.11.10 · Pattern — page tabs as a pill
// Storybook: Components/Tab → Pattern — page tabs as a pill (?path=/story/components-tab--page-pill)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Badge, Tab } from "@thewhatmatters/wmds";

export type KitPage = "insights" | "kit" | "pitches";

export interface KitPageTabsProps {
  /** The page on screen. */
  page: KitPage;
  /** Go to a page — the app's router (each tab has its own URL). */
  onNavigate: (page: KitPage) => void;
}

const pages: readonly KitPage[] = ["insights", "kit", "pitches"];

function isKitPage(value: string): value is KitPage {
  return pages.some((page) => page === value);
}

/** Centred in the top bar from md; a full-width row of three equal tabs below it. */
export function KitPageTabs({ page, onNavigate }: KitPageTabsProps) {
  return (
    <Tab.Group
      aria-label="Kit pages"
      value={page}
      onValueChange={(value) => {
        if (isKitPage(value)) onNavigate(value);
      }}
      variant="pill"
      size="lg"
      layout="stretch-mobile"
      className="justify-center"
    >
      <Tab value="insights">Insights</Tab>
      <Tab value="kit">Kit</Tab>
      <Tab
        value="pitches"
        end={
          <Badge size="xs" emphasis="outline" mono>
            Pro
          </Badge>
        }
      >
        Pitches
      </Tab>
    </Tab.Group>
  );
}
