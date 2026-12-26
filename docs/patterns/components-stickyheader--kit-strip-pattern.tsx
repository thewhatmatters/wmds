// @thewhatmatters/wmds@0.11.13 · Pattern — collapsing profile strip
// Storybook: Components/StickyHeader → Pattern — collapsing profile strip (?path=/story/components-stickyheader--kit-strip-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Copy, Share } from "lucide-react";
import { Avatar, Button, IconButton, StickyHeader } from "@thewhatmatters/wmds";

export interface KitStripProps {
  name: string;
  address: string;
  onCopy: () => void;
  onShare: () => void;
}

export function KitStrip({ name, address, onCopy, onShare }: KitStripProps) {
  return (
    <StickyHeader
      as="aside"
      aria-label="Your kit"
      expanded={
        <div className="flex flex-col gap-4 px-4 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} size="lg" />
            <div className="min-w-0">
              <p className="type-heading-3 m-0 truncate text-fg">{name}&apos;s kit</p>
              <p className="type-supporting m-0 truncate">Live at {address}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button role="primary" size="md" icon={<Copy strokeWidth={2} />} onClick={onCopy}>
              Copy kit link
            </Button>
            <Button role="secondary" size="md" icon={<Share strokeWidth={2} />} onClick={onShare}>
              Share
            </Button>
          </div>
        </div>
      }
      collapsed={
        <div className="flex w-full min-w-0 items-center gap-3 px-4">
          <Avatar name={name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="type-label m-0 truncate text-fg">{name}</p>
            <p className="type-supporting m-0 truncate">Live at {address}</p>
          </div>
          <IconButton role="ghost" size="md" icon={<Copy strokeWidth={2} />} aria-label="Copy kit link" onClick={onCopy} />
          <IconButton role="ghost" size="md" icon={<Share strokeWidth={2} />} aria-label="Share" onClick={onShare} />
        </div>
      }
    />
  );
}
