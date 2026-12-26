// @thewhatmatters/wmds@0.11.13 · Pattern — round theme button in a bottom bar
// Storybook: Components/Select → Pattern — round theme button in a bottom bar (?path=/story/components-select--icon-bottom-bar)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { FileText, Feather, LayoutGrid, Moon, Palette, Sun } from "lucide-react";
import { Button, Select, type SelectOption } from "@thewhatmatters/wmds";

const kitThemes: SelectOption[] = [
  { value: "pitchkit", label: "PitchKit", start: <LayoutGrid strokeWidth={2} /> },
  { value: "soft", label: "Soft", start: <Sun strokeWidth={2} /> },
  { value: "paper", label: "Paper", start: <Feather strokeWidth={2} /> },
  { value: "studio", label: "Studio", start: <Moon strokeWidth={2} /> },
  { value: "report", label: "Report", start: <FileText strokeWidth={2} /> },
];

export interface KitThemeButtonBarProps {
  theme: string;
  onThemeChange: (theme: string) => void;
  onShare: () => void;
}

export function KitThemeButtonBar({ theme, onThemeChange, onShare }: KitThemeButtonBarProps) {
  const current = kitThemes.find((option) => option.value === theme)?.label ?? theme;
  return (
    <div className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-2 rounded-[var(--radius-surface)] bg-surface p-2 shadow-soft-sm">
      <Button className="min-w-0 flex-1" onClick={onShare}>
        Share
      </Button>
      <Select
        appearance="icon"
        icon={<Palette strokeWidth={2} />}
        aria-label={`Kit theme: ${current}`}
        options={kitThemes}
        value={theme}
        onValueChange={onThemeChange}
      />
    </div>
  );
}
