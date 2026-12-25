// @thewhatmatters/wmds@0.11.12 · Pattern — soft theme picker in a bottom bar
// Storybook: Components/Select → Pattern — soft theme picker in a bottom bar (?path=/story/components-select--soft-bottom-bar)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { FileText, Feather, LayoutGrid, Moon, Sun } from "lucide-react";
import { Button, Select, type SelectOption } from "@thewhatmatters/wmds";

const kitThemes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} /> },
];

export interface KitThemeBarProps {
  theme: string;
  onThemeChange: (theme: string) => void;
  onShare: () => void;
}

export function KitThemeBar({ theme, onThemeChange, onShare }: KitThemeBarProps) {
  return (
    <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius-surface)] bg-surface p-2 shadow-soft-sm">
      <Select
        appearance="soft"
        aria-label="Kit theme"
        className="min-w-0 flex-1"
        options={kitThemes}
        value={theme}
        onValueChange={onThemeChange}
      />
      <Button onClick={onShare}>Share</Button>
    </div>
  );
}
