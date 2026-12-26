// @thewhatmatters/wmds@0.11.13 · Pattern — connect an account
// Storybook: Components/ConnectionList → Pattern — connect an account (?path=/story/components-connectionlist--connect-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { Camera } from "lucide-react";
import { Button, ConnectionList } from "@thewhatmatters/wmds";

export function ConnectInstagram({
  pending,
  error,
}: {
  pending: boolean;
  /** Why the last attempt failed, if it did. */
  error: string | null;
}) {
  return (
    <ConnectionList aria-label="Connect an account">
      <ConnectionList.Item
        icon={<Camera />}
        name="Instagram"
        description="Needs a professional (business or creator) account."
        status={error != null ? "error" : pending ? "pending" : "idle"}
        error={error}
        action={({ "aria-describedby": describedBy }) => (
          <form action="/auth/instagram" method="post">
            <Button
              type="submit"
              wrap
              status={pending ? "loading" : "idle"}
              statusLabels={{ idle: "Connect", loading: "Connecting…" }}
              aria-label={pending ? undefined : "Connect Instagram"}
              aria-describedby={describedBy}
            >
              Connect
            </Button>
          </form>
        )}
      />
    </ConnectionList>
  );
}
