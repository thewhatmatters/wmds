// @thewhatmatters/wmds@0.11.15 · Pattern — full screen on phones
// Storybook: Components/Dialog → Pattern — full screen on phones (?path=/story/components-dialog--full-on-mobile)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Button, Dialog, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

export interface DigestField {
  label: string;
  options: SelectOption[];
  defaultValue: string;
}

export interface DigestSettingsDialogProps {
  email: string;
  fields: DigestField[];
  onSave: () => void;
}

export function DigestSettingsDialog({ email, fields, onSave }: DigestSettingsDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button role="secondary" onClick={() => setOpen(true)}>
        Notification settings
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content size="md" phone="full" title="Notification settings">
          <Dialog.Body>
            <p className="text-muted">
              Choose where WhatMatters sends your weekly digest and how often you hear about new replies.
            </p>
            <Input label="Email for the digest" type="email" defaultValue={email} />
            {fields.map((field) => (
              <Select key={field.label} label={field.label} options={field.options} defaultValue={field.defaultValue} />
            ))}
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              onClick: () => {
                onSave();
                setOpen(false);
              },
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}
