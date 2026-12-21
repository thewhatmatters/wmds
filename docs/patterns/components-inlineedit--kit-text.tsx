// @thewhatmatters/wmds@0.6.6 · Pattern — kit text edited in place
// Storybook: Components/InlineEdit → Pattern — kit text edited in place (?path=/story/components-inlineedit--kit-text)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { useState } from "react";
import { InlineEdit, type InlineEditState } from "@thewhatmatters/wmds";

export interface KitTextProps {
  name: string;
  intro: string;
  replyNote: string;
  /** Persist one field. Reject to keep the field open with what was typed. */
  save: (field: "name" | "intro" | "replyNote", value: string) => Promise<void>;
}

const statusWords: Record<InlineEditState, string> = {
  idle: "Click any text on your kit to change it",
  editing: "Click any text on your kit to change it",
  saving: "Saving…",
  error: "Couldn't save. Try again",
};

export function KitText({ name, intro, replyNote, save }: KitTextProps) {
  const [values, setValues] = useState({ name, intro, replyNote });
  const [status, setStatus] = useState("Click any text on your kit to change it");

  function saveField(field: "name" | "intro" | "replyNote") {
    return async (next: string) => {
      await save(field, next);
      setValues((current) => ({ ...current, [field]: next }));
    };
  }

  return (
    <div className="flex max-w-[40rem] flex-col gap-6">
      <h1 className="type-display-3 text-fg">
        <InlineEdit label="Name" value={values.name} maxLength={40} onSave={saveField("name")} onStateChange={(state) => setStatus(statusWords[state])} onSaved={() => setStatus("Saved")} />
      </h1>
      <div className="type-lead text-fg">
        <InlineEdit
          label="Intro"
          placeholder="Add an intro"
          multiline
          target={160}
          maxLength={280}
          value={values.intro}
          onSave={saveField("intro")}
          onStateChange={(state) => setStatus(statusWords[state])}
          onSaved={() => setStatus("Saved")}
        />
      </div>
      <div className="type-body text-muted">
        <InlineEdit
          label="Reply note"
          placeholder="Add a reply note"
          multiline
          maxLength={120}
          value={values.replyNote}
          onSave={saveField("replyNote")}
          onStateChange={(state) => setStatus(statusWords[state])}
          onSaved={() => setStatus("Saved")}
        />
      </div>
      <p role="status" className="type-supporting text-muted">
        {status}
      </p>
    </div>
  );
}
