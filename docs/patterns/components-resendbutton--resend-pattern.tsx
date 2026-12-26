// @thewhatmatters/wmds@0.11.14 · Pattern — resend code
// Storybook: Components/ResendButton → Pattern — resend code (?path=/story/components-resendbutton--resend-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { ResendButton } from "@thewhatmatters/wmds";

export function ResendCode({
  resetAt,
  onResend,
}: {
  /** The server's rate-limit reset time; null when resends are allowed. */
  resetAt: Date | null;
  onResend: () => Promise<void>;
}) {
  return <ResendButton seconds={60} onResend={onResend} lockedUntil={resetAt} />;
}
