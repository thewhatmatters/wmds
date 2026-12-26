// @thewhatmatters/wmds@0.11.13 · Pattern — sign-in code
// Storybook: Components/CodeInput → Pattern — sign-in code (?path=/story/components-codeinput--sign-in-code-pattern)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { useState, type FormEvent } from "react";
import { Button, CodeInput, Field } from "@thewhatmatters/wmds";

export type SignInCodeResult = "ok" | "wrong";

export function SignInCode({
  email,
  onVerify,
}: {
  email: string;
  onVerify: (code: string) => Promise<SignInCodeResult>;
}) {
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [wrong, setWrong] = useState(false);

  async function verify(value: string) {
    if (verifying || value.length < 6) return;
    setVerifying(true);
    const result = await onVerify(value);
    setVerifying(false);
    setWrong(result === "wrong");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void verify(code);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="type-heading-2 text-fg">Check your email</h2>
        <p className="type-body text-muted">
          We sent a 6-digit code to <strong className="break-all text-fg">{email}</strong>
        </p>
      </div>
      <Field label="Sign-in code">
        <CodeInput
          groups={[3, 3]}
          maxLength={8}
          value={code}
          onChange={(value) => {
            setCode(value);
            setWrong(false);
          }}
          onComplete={(value) => void verify(value)}
          readOnly={verifying}
          status={wrong ? "error" : undefined}
          message={wrong ? "That code didn’t match. Check the 6 digits and try again." : undefined}
          autoFocus
        />
      </Field>
      <Button
        type="submit"
        size="lg"
        status={verifying ? "loading" : "idle"}
        statusLabels={{ idle: "Sign in", loading: "Signing in…" }}
        className="w-full"
      >
        Sign in
      </Button>
    </form>
  );
}
