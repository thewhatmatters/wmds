// @thewhatmatters/wmds@0.6.3 · Pattern — full screen on phones
// Storybook: Components/Dialog → Pattern — full screen on phones (?path=/story/components-dialog--full-on-mobile)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button, Dialog, IconButton, Input } from "@thewhatmatters/wmds";

export interface ProfileValues {
  name: string;
  city: string;
}

export interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: ProfileValues;
  onSave: (values: ProfileValues) => void;
}

export function EditProfileDialog({ open, onOpenChange, initial, onSave }: EditProfileDialogProps) {
  const [values, setValues] = useState<ProfileValues>(initial);
  const changed = values.name !== initial.name || values.city !== initial.city;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Dialog.Content
        fullOnMobile
        headerLayout="bar"
        showClose={false}
        title="Edit profile"
        headerStart={
          <IconButton role="ghost" size="md" icon={<X />} aria-label="Close" onClick={() => onOpenChange(false)} />
        }
        headerEnd={
          <Button role="primary" size="md" disabled={!changed} onClick={() => onSave(values)}>
            Save
          </Button>
        }
      >
        <div className="flex flex-col gap-5 pb-2">
          <Input
            label="Name"
            value={values.name}
            onChange={(event) => setValues({ ...values, name: event.target.value })}
          />
          <Input
            label="City"
            value={values.city}
            onChange={(event) => setValues({ ...values, city: event.target.value })}
          />
        </div>
      </Dialog.Content>
    </Dialog>
  );
}
