// @thewhatmatters/wmds@0.11.15 · Pattern — links outside the panel
// Storybook: Components/Dialog → Pattern — links outside the panel (?path=/story/components-dialog--outside-links)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { Button, Dialog, TextLink } from "@thewhatmatters/wmds";

export function ConnectGate({ email }: { email: string }) {
  const [open, setOpen] = useState(true);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Open the gate
      </Button>
      <Dialog open={open} onOpenChange={setOpen} dismissOnBackdrop={false} dismissOnEscape={false}>
        <Dialog.Content title="Build your live media kit" showClose={false}>
          <Dialog.Body>
            <p className="text-muted">Connect Instagram once and your numbers stay up to date.</p>
            <Button role="primary" className="w-full" onClick={() => setOpen(false)}>
              Connect Instagram
            </Button>
            <p className="type-supporting text-muted break-all">Signed in as {email}</p>
          </Dialog.Body>
        </Dialog.Content>
        <Dialog.Outside as="nav" aria-label="Account and help">
          <TextLink href="/privacy">Privacy</TextLink>
          <TextLink href="/support">Support</TextLink>
          <TextLink href="/delete">Delete your data</TextLink>
        </Dialog.Outside>
      </Dialog>
    </>
  );
}
