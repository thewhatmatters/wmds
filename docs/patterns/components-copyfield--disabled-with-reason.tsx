// @thewhatmatters/wmds@0.11.13 · Pattern — disabled with a reason
// Storybook: Components/CopyField → Pattern — disabled with a reason (?path=/story/components-copyfield--disabled-with-reason)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { CopyField } from "@thewhatmatters/wmds";

export function KitLinkUntilLive({ handle, live }: { handle: string; live: boolean }) {
  return (
    <CopyField
      label="Your kit link"
      value={`https://pitchkit.app/k/${handle}`}
      displayValue={`pitchkit.app/k/${handle}`}
      copyLabel="Copy link"
      disabled={!live}
      disabledReason="Connect Instagram to share your kit"
    />
  );
}
