// @thewhatmatters/wmds@0.11.14 · Pattern — dialog
// Storybook: Components/Dialog → Pattern — dialog (?path=/story/components-dialog--default-dialog)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { Button, Dialog, Input, Select, type SelectOption } from "@thewhatmatters/wmds";

export interface NotificationValues {
  email: string;
  replies: string;
}

export interface NotificationSettingsDialogProps {
  initial: NotificationValues;
  replyOptions: SelectOption[];
  onSave: (values: NotificationValues) => void;
}

export function NotificationSettingsDialog({ initial, replyOptions, onSave }: NotificationSettingsDialogProps) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(initial);

  return (
    <>
      <Button role="primary" onClick={() => setOpen(true)}>
        Notification settings
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content title="Notification settings">
          <Dialog.Body>
            <p className="text-muted">
              Choose where WhatMatters sends your weekly digest and how often you hear about new replies.
            </p>
            <Input
              label="Email for the digest"
              type="email"
              value={values.email}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
            <Select
              label="New replies"
              options={replyOptions}
              value={values.replies}
              onValueChange={(replies) => setValues({ ...values, replies })}
            />
          </Dialog.Body>
          <Dialog.Footer
            cancel
            primary={{
              label: "Save",
              onClick: () => {
                onSave(values);
                setOpen(false);
              },
            }}
          />
        </Dialog.Content>
      </Dialog>
    </>
  );
}
