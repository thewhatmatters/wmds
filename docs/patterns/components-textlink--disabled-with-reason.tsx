// @thewhatmatters/wmds@0.11.14 · Pattern — disabled with a reason
// Storybook: Components/TextLink → Pattern — disabled with a reason (?path=/story/components-textlink--disabled-with-reason)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { TextLink } from "@thewhatmatters/wmds";

export function OpenKit({ href, live }: { href: string; live: boolean }) {
  return (
    <p className="type-body text-fg">
      <TextLink href={href} disabled={!live} disabledReason="Connect Instagram to open your kit">
        Open my kit
      </TextLink>
    </p>
  );
}
