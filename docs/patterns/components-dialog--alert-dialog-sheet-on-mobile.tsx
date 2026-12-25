// @thewhatmatters/wmds@0.11.11 · Pattern — alert dialog (sheet on phones)
// Storybook: Components/Dialog → Pattern — alert dialog (sheet on phones) (?path=/story/components-dialog--alert-dialog-sheet-on-mobile)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState } from "react";
import { AlertDialog, Button } from "@thewhatmatters/wmds";

export function SignOutConfirm({ onSignOut }: { onSignOut: () => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Sign out
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        placement="sheet-on-mobile"
        title="Sign out?"
        description="Your kit stays live. Sign in again with a code from your email."
        confirmLabel="Sign out"
        onConfirm={() => {
          setOpen(false);
          onSignOut();
        }}
      />
    </>
  );
}
