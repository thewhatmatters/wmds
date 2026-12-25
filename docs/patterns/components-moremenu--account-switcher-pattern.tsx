// @thewhatmatters/wmds@0.11.11 · Pattern — account switcher in the avatar menu
// Storybook: Components/MoreMenu → Pattern — account switcher in the avatar menu (?path=/story/components-moremenu--account-switcher-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { LogOut, Plus, SquareArrowOutUpRight, UserRound } from "lucide-react";
import { Avatar, ButtonIcon, MoreMenu } from "@thewhatmatters/wmds";

export interface SwitcherAccount {
  id: string;
  /** "@demo" */
  handle: string;
  /** The Instagram photo; without it the row shows the initials. */
  photo?: string;
  /** No new numbers come in until the person connects it again. */
  stopped?: boolean;
}

export interface AccountSwitcherProps {
  /** The connected accounts, in the order they were added. */
  accounts: SwitcherAccount[];
  /** The id of the account that is open. */
  openId: string;
  /** How many accounts one login can hold. */
  limit: number;
  /** The public kit's address. */
  kitHref: string;
  onSwitch: (id: string) => void;
  onAdd: () => void;
  onSignOut: () => void;
}

export function AccountSwitcher({ accounts, openId, limit, kitHref, onSwitch, onAdd, onSignOut }: AccountSwitcherProps) {
  const open = accounts.find((account) => account.id === openId) ?? accounts[0];
  const handle = open?.handle ?? "";
  const several = accounts.length > 1;
  return (
    <MoreMenu
      aria-label={several ? `Account menu, ${handle}` : "Account menu"}
      avatar={{ name: handle, src: open?.photo, label: several ? handle : undefined }}
      groups={[
        {
          label: "Instagram accounts",
          items: [
            ...accounts.map((account) => ({
              id: account.id,
              label: account.handle,
              description: account.stopped ? "Stopped updating. Reconnect it in Account." : undefined,
              start: <Avatar name={account.handle} src={account.photo} size="sm" decorative />,
              selected: account.id === openId,
            })),
            {
              id: "add",
              label: "Add Instagram account",
              start: (
                <ButtonIcon size="sm">
                  <Plus strokeWidth={2} />
                </ButtonIcon>
              ),
              disabled: accounts.length >= limit,
              disabledReason: `${accounts.length} of ${limit} accounts. Disconnect one to add another.`,
            },
          ],
        },
        {
          items: [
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
          ],
        },
      ]}
      onAction={(id) => {
        if (id === "add") onAdd();
        else if (id === "sign-out") onSignOut();
        else if (accounts.some((account) => account.id === id)) onSwitch(id);
      }}
    />
  );
}
