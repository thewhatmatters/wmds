// @thewhatmatters/wmds@0.11.10 · Pattern — short link, full address copied
// Storybook: Components/CopyField → Pattern — short link, full address copied (?path=/story/components-copyfield--short-link)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { CopyField } from "@thewhatmatters/wmds";

export function KitLink({ handle }: { handle: string }) {
  return (
    <CopyField
      label="Your kit link"
      value={`https://pitchkit.app/k/${handle}`}
      displayValue={`pitchkit.app/k/${handle}`}
      copyLabel="Copy link"
    />
  );
}
