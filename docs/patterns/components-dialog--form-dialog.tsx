// @thewhatmatters/wmds@0.11.15 · Pattern — form dialog
// Storybook: Components/Dialog → Pattern — form dialog (?path=/story/components-dialog--form-dialog)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Button, Dialog, Input } from "@thewhatmatters/wmds";

export interface RenamePitchDialogProps {
  name: string;
  /** Resolves once the new name is saved. */
  onSave: (name: string) => Promise<void>;
}

export function RenamePitchDialog({ name, onSave }: RenamePitchDialogProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(name);
  const [saving, setSaving] = useState(false);
  const changed = draft.trim() !== name && draft.trim() !== "";

  async function save() {
    setSaving(true);
    try {
      await onSave(draft.trim());
      setOpen(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Button
        role="secondary"
        onClick={() => {
          setDraft(name);
          setOpen(true);
        }}
      >
        Rename pitch
      </Button>
      <Dialog open={open} onOpenChange={setOpen} unsaved={changed && !saving}>
        <Dialog.Content size="sm" title="Rename pitch">
          <Dialog.Body>
            <Input
              label="Pitch name"
              description="Brands see this name at the top of the pitch."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              disabled: !changed,
              disabledReason: "Change the name to save.",
              status: saving ? "loading" : undefined,
              onClick: () => void save(),
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}
