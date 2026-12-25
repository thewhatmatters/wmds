// @thewhatmatters/wmds@0.11.12 · Pattern — links outside the sheet
// Storybook: Components/Sheet → Pattern — links outside the sheet (?path=/story/components-sheet--outside-links)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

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
