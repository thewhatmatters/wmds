// @thewhatmatters/wmds@0.11.14 · Pattern — share popover
// Storybook: Components/Popover → Pattern — share popover (?path=/story/components-popover--share-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Mail, QrCode, Share } from "lucide-react";
import { Button, CopyField, Popover } from "@thewhatmatters/wmds";

export interface SharePopoverProps {
  address: string;
}

export function SharePopover({ address }: SharePopoverProps) {
  return (
    <Popover phone="sheet">
      <Popover.Trigger
        render={
          <Button role="secondary" size="md" icon={<Share strokeWidth={2} />}>
            Share
          </Button>
        }
      />
      <Popover.Content title="Share your kit" description="Anyone with the link sees your live kit.">
        <div className="flex flex-col gap-3">
          <CopyField label="Kit link" value={address} copyLabel="Copy link" />
          <div className="grid gap-2">
            <Button
              role="outline"
              emphasis="quiet"
              align="start"
              icon={<Mail strokeWidth={2} />}
              render={<a href={"mailto:?body=" + encodeURIComponent(address)} />}
            >
              Send by email
            </Button>
            <Button role="outline" emphasis="quiet" align="start" icon={<QrCode strokeWidth={2} />}>
              Show a QR code
            </Button>
          </div>
        </div>
      </Popover.Content>
    </Popover>
  );
}
