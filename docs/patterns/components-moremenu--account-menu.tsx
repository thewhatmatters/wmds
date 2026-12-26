// @thewhatmatters/wmds@0.11.15 · Pattern — account menu
// Storybook: Components/MoreMenu → Pattern — account menu (?path=/story/components-moremenu--account-menu)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { LogOut, SquareArrowOutUpRight, UserRound } from "lucide-react";
import { ButtonIcon, MoreMenu } from "@thewhatmatters/wmds";

export interface AccountMenuProps {
  name: string;
  handle: string;
  /** The Instagram photo; without it the menu shows the initials. */
  photo?: string;
  /** The public kit's address. */
  kitHref: string;
  onSignOut: () => void;
}

export function AccountMenu({ name, handle, photo, kitHref, onSignOut }: AccountMenuProps) {
  return (
    <MoreMenu
      aria-label="Account menu"
      avatar={{ name, src: photo }}
      header={{ title: name, description: handle }}
      items={[
        {
          id: "account",
          label: "Account",
          href: "/account",
          start: (
            <ButtonIcon size="sm">
              <UserRound strokeWidth={2} />
            </ButtonIcon>
          ),
        },
        {
          id: "open-kit",
          label: "Open kit",
          href: kitHref,
          newTab: true,
          start: (
            <ButtonIcon size="sm">
              <SquareArrowOutUpRight strokeWidth={2} />
            </ButtonIcon>
          ),
        },
        {
          id: "sign-out",
          label: "Sign out",
          start: (
            <ButtonIcon size="sm">
              <LogOut strokeWidth={2} />
            </ButtonIcon>
          ),
        },
      ]}
      onAction={(id) => {
        if (id === "sign-out") onSignOut();
      }}
    />
  );
}
