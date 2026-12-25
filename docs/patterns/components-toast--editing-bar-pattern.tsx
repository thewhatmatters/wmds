// @thewhatmatters/wmds@0.11.11 · Pattern — editing bar
// Storybook: Components/Toast → Pattern — editing bar (?path=/story/components-toast--editing-bar-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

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
