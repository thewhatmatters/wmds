// @thewhatmatters/wmds@0.11.10 · Pattern — message that stays, in a list
// Storybook: Components/Toast → Pattern — message that stays, in a list (?path=/story/components-toast--save-failed-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Button, Toaster, toast } from "@thewhatmatters/wmds";

export interface SaveFailedToastProps {
  /** Open the place where the change can be repeated. */
  onOpen: () => void;
}

export function SaveFailedToast({ onOpen }: SaveFailedToastProps) {
  function saveFailed() {
    toast.add({
      id: "save-failed",
      title: "A kit change wasn’t saved",
      description: "Brands still see your kit as it was.",
      tone: "error",
      duration: null,
      actionPlacement: "below",
      action: { label: "Open Kit", onClick: onOpen },
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button role="secondary" onClick={saveFailed}>
          Fail a save
        </Button>
        <Button role="secondary" onClick={() => toast.add({ title: "Kit link copied", tone: "success" })}>
          Copy link
        </Button>
      </div>
      <Toaster layout="list" />
    </>
  );
}
