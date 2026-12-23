import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type FormEvent } from "react";
import { type ButtonStatus } from "../components/atoms/Button/buttonStatusStyles";
import { expect, userEvent, waitFor } from "storybook/test";
import { Field } from "../components/molecules/Field/Field";
import { Search } from "../components/molecules/Search/Search";
import { searchFieldMinRem } from "../components/molecules/Search/searchStyles";

/**
 * Browser interaction tests for **Search** as a one-field signup — run via `npm run test:interactions`.
 * `actionType="submit"` sends the form from the inset button and from Enter; `status` + `message` open the band
 * under the pill without remounting the field.
 */
const meta = {
  title: "Internal/Interactions/Search",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Signup() {
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState<string | null>(null);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!email.includes("@") || !email.includes(".")) {
      setError("Enter an email address, like name@example.com.");
      return;
    }
    setError(undefined);
    setSent(email);
  };
  return (
    <form className="w-96" onSubmit={submit} noValidate>
      <Field label="Email address">
        <Search type="email" name="email" actionLabel="Subscribe" actionType="submit" status={error ? "error" : undefined} message={error} />
      </Field>
      {sent ? <p>Sent {sent}</p> : null}
    </form>
  );
}

export const SubmitsAndShowsTheMessage: Story = {
  name: "submit action sends the form; a message opens the band and keeps the field",
  render: () => <Signup />,
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Email address");
    const button = canvas.getByRole("button", { name: "Subscribe" });
    expect(button.getAttribute("type")).toBe("submit");

    // A wrong address: the band opens, the field is marked invalid and described by the message.
    await userEvent.type(field, "randy@");
    await userEvent.click(button);
    const alert = await canvas.findByRole("alert");
    expect(alert.textContent).toContain("Enter an email address");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toContain(alert.id);
    // Same <input>: the text and focus survive the band opening (Errors and validation V4).
    expect(canvas.getByLabelText("Email address")).toBe(field);
    expect((field as HTMLInputElement).value).toBe("randy@");

    // Enter sends the form too.
    await userEvent.type(field, "example.com{Enter}");
    await waitFor(() => expect(canvas.getByText("Sent randy@example.com")).toBeTruthy());
    expect(canvas.queryByRole("alert")).toBeNull();
    expect(field.getAttribute("aria-invalid")).toBeNull();
  },
};

function SlowSignup() {
  const [send, setSend] = useState<ButtonStatus>("idle");
  const [sends, setSends] = useState(0);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSends((count) => count + 1);
    setSend("loading");
    window.setTimeout(() => setSend("success"), 900);
  };
  return (
    <form className="w-96" onSubmit={submit} noValidate>
      <Field label="Email address">
        <Search
          type="email"
          name="email"
          actionLabel="Subscribe"
          actionType="submit"
          actionStatus={send}
          actionStatusLabels={{ loading: "Subscribing…", success: "Subscribed", error: "Try again" }}
        />
      </Field>
      <p>Sends: {sends}</p>
    </form>
  );
}

export const ActionShowsTheSend: Story = {
  name: "actionStatus: the inset action shows the send, and sends once",
  render: () => <SlowSignup />,
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Email address");
    const button = canvas.getByRole("button", { name: "Subscribe" });
    const atRest = { width: button.offsetWidth, height: button.offsetHeight };
    // A Button sm in md.
    expect(atRest.height).toBe(36);
    expect(button.getAttribute("aria-busy")).toBeNull();

    await userEvent.type(field, "randy@example.com");
    await userEvent.click(button);
    await waitFor(() => expect(button.getAttribute("aria-busy")).toBe("true"));
    // The same button, still holding the focus, at the same size, saying what is happening.
    expect(button.isConnected).toBe(true);
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.hasAttribute("disabled")).toBe(false);
    // The old label leaves as the new one arrives, so wait for the swap to finish.
    await waitFor(() => expect(button.textContent).toBe("Subscribing…"));
    expect(button.offsetWidth).toBe(atRest.width);
    expect(button.offsetHeight).toBe(atRest.height);

    // A second press, and Enter in the field, don't send again: the busy button stops a press from the
    // pointer, the keyboard or script.
    await userEvent.click(button);
    button.click();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(button);
    await userEvent.type(field, "{Enter}");
    expect(canvas.getByText("Sends: 1")).toBeTruthy();

    await waitFor(() => expect(button.dataset.status).toBe("success"), { timeout: 3000 });
    await waitFor(() => expect(button.textContent).toBe("Subscribed"));
    expect(button.getAttribute("aria-busy")).toBeNull();
    expect(button.offsetWidth).toBe(atRest.width);
    expect(button.offsetHeight).toBe(atRest.height);
    expect(canvas.getByText("Sends: 1")).toBeTruthy();
    // Let the label's swap finish before the accessibility pass reads the colours.
    await new Promise((resolve) => window.setTimeout(resolve, 600));
  },
};

export const ActionSendSizes: Story = {
  name: "actionStatus: sm, md and lg are the plain action's height in every state",
  render: () => (
    <div className="flex w-96 flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <Search key={size} size={size} label={`Email ${size} plain`} actionLabel="Subscribe" />
      ))}
      {(["sm", "md", "lg"] as const).map((size) =>
        (["idle", "loading", "success", "error"] as const).map((state) => (
          <Search
            key={`${size}-${state}`}
            size={size}
            label={`Email ${size} ${state}`}
            actionLabel="Subscribe"
            actionStatus={state}
            actionStatusLabels={{ loading: "Subscribing…", success: "Subscribed", error: "Try again" }}
          />
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const all = [...canvasElement.querySelectorAll<HTMLElement>("button")];
    const plain = all.filter((button) => button.dataset.status == null);
    const buttons = all.filter((button) => button.dataset.status != null);
    expect(plain).toHaveLength(3);
    expect(buttons).toHaveLength(12);
    // What the plain action measures in sm, md and lg: turning `actionStatus` on must not change it.
    const want = { xs: plain[0]!.offsetHeight, sm: plain[1]!.offsetHeight };
    expect(want).toEqual({ xs: 28, sm: 36 });
    expect(plain[2]!.offsetHeight).toBe(36);
    for (const button of buttons) {
      expect(button.offsetHeight).toBe(want[button.dataset.size as keyof typeof want]);
      // Inside the pill, top and bottom: the action never grows past the shell.
      const shell = button.closest<HTMLElement>("[data-variant]")!;
      expect(button.getBoundingClientRect().top).toBeGreaterThan(shell.getBoundingClientRect().top);
      expect(button.getBoundingClientRect().bottom).toBeLessThan(shell.getBoundingClientRect().bottom);
    }
    // One width per size, whatever the state.
    for (const size of ["xs", "sm"]) {
      const widths = new Set(buttons.filter((button) => button.dataset.size === size).map((button) => button.offsetWidth));
      expect(widths.size).toBe(1);
    }
  },
};

/** At this place's width and text size: is the button under the field, and are both whole? */
const inPlace = (width: string, text: string, size: "sm" | "md" | "lg", below: boolean, message?: string, props?: { actionStatus: ButtonStatus; actionStatusLabels: Partial<Record<ButtonStatus, string>> }, action = "Subscribe"): Story => ({
  render: () => (
    <form style={{ width }} onSubmit={(event) => event.preventDefault()} noValidate>
      <Search size={size} label="Email address" type="email" defaultValue="randy@" actionLabel={action} actionType="submit" status={message ? "error" : undefined} message={message} {...props} />
    </form>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = document.documentElement;
    root.style.fontSize = text;
    const rem = parseFloat(getComputedStyle(root).fontSize);
    try {
      const field = canvas.getByLabelText("Email address");
      const button = canvas.getByRole("button", { name: action });
      const place = canvasElement.querySelector("form")!.getBoundingClientRect();
      await waitFor(() => expect(button.getBoundingClientRect().top > field.getBoundingClientRect().bottom).toBe(below));
      const box = button.getBoundingClientRect();
      const pill = [...canvasElement.querySelectorAll<HTMLElement>("[data-variant], [data-variant] > div")].find((node) => node.getClientRects().length > 0)!.getBoundingClientRect();
      const height = { sm: 2.25, md: 2.75, lg: 3 }[size] * rem;
      expect(pill.height).toBeCloseTo(height, 0);
      expect(pill.width).toBeCloseTo(place.width, 0);
      if (!below) {
        // As it was: the button inside the pill, and a field with its least room.
        expect(field.getBoundingClientRect().width).toBeGreaterThanOrEqual(searchFieldMinRem * rem);
        expect(box.right).toBeLessThan(pill.right);
        expect(box.height).toBeLessThan(pill.height);
        return;
      }
      expect(box.width).toBeCloseTo(pill.width, 0);
      expect(box.height).toBeCloseTo(pill.height, 0);
      const above = message ? canvas.getByRole("alert").getBoundingClientRect() : pill;
      expect(box.top - above.bottom).toBeCloseTo(0.5 * rem, 0);
      // The word is whole, on the button's middle.
      const range = document.createRange();
      range.selectNodeContents(button);
      const word = range.getBoundingClientRect();
      expect(word.left).toBeGreaterThan(box.left);
      expect(word.right).toBeLessThan(box.right);
      expect(Math.abs(word.left + word.width / 2 - (box.left + box.width / 2))).toBeLessThan(1);
      // The same tab order.
      field.focus();
      await userEvent.tab();
      expect(document.activeElement).toBe(button);
    } finally {
      root.style.fontSize = "";
    }
  },
});
export const Phone320: Story = { name: "a 320px phone at 100% text: beside the field, as before", ...inPlace("288px", "100%", "md", false) };
export const Phone320Status: Story = {
  name: "a 320px phone at 100% text, with room kept for Subscribing…: beside the field, as before",
  ...inPlace("272px", "100%", "md", false, undefined, { actionStatus: "idle", actionStatusLabels: { loading: "Subscribing…", success: "Subscribed", error: "Try again" } }),
};
export const Phone320Large: Story = { name: "a 320px phone at 200% text: the button under the field", ...inPlace("256px", "200%", "md", true) };
export const Phone390Large: Story = { name: "a 390px phone at 200% text: the button under the field", ...inPlace("326px", "200%", "lg", true) };
export const NarrowColumn: Story = { name: "a narrow column at 100% text: the button under the field", ...inPlace("180px", "100%", "sm", true) };
export const Go320Large: Story = { name: "GO on a 320px phone at 200% text: the button under the field", ...inPlace("256px", "200%", "md", true, undefined, undefined, "GO") };
export const Go390Large: Story = { name: "GO on a 390px phone at 200% text: the button under the field", ...inPlace("326px", "200%", "md", true, undefined, undefined, "GO") };
export const Sidebar: Story = { name: "an app sidebar at 100% text: beside the field, as before", ...inPlace("184px", "100%", "sm", false, undefined, undefined, "Search") };
export const StackedMessage: Story = {
  name: "under the field, a message stays with the field and the button comes after it",
  ...inPlace("256px", "200%", "md", true, "Enter an email address, like name@example.com."),
};

type Send = { send: ButtonStatus; message?: string };
const sendSteps: Send[] = [
  { send: "idle" },
  { send: "loading" },
  { send: "error", message: "Enter an email address, like name@example.com." },
  { send: "loading" },
  { send: "success" },
  { send: "idle" },
];

function SendSteps() {
  const [step, setStep] = useState(0);
  const { send, message } = sendSteps[step]!;
  return (
    <>
      <Search
        label="Email address"
        type="email"
        defaultValue="randy@"
        actionLabel="Subscribe"
        actionStatus={send}
        actionStatusLabels={{ loading: "Subscribing…", success: "Subscribed", error: "Try again" }}
        status={message ? "error" : undefined}
        message={message}
      />
      <button type="button" onClick={() => setStep((now) => now + 1)}>
        Next step
      </button>
    </>
  );
}

/** A signup from rest to sent, in a phone's column: where the button is never changes on the way, in any frame. */
const keepsItsPlace = (phone: number, text: number): Story => ({
  name: `a ${phone}px phone at ${text}% text: sending, error and sent never move the button`,
  render: () => (
    <div style={{ width: phone - 48 }}>
      <SendSteps />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = document.documentElement;
    root.style.fontSize = `${text}%`;
    const search = canvasElement.querySelector<HTMLElement>("[class~='group/search']")!;
    const field = canvas.getByLabelText("Email address");
    const button = search.querySelector<HTMLElement>("button")!;
    const below = () => button.getBoundingClientRect().top >= field.getBoundingClientRect().bottom;
    try {
      await waitFor(() => expect(below()).toBe(text > 100));
      const seen = new Set<string>();
      const fits = new Set<string>();
      const watcher = new MutationObserver(() => fits.add(search.dataset.fit ?? ""));
      watcher.observe(search, { attributes: true, attributeFilter: ["data-fit"] });
      fits.add(search.dataset.fit ?? "");
      for (let step = 1; step <= sendSteps.length; step++) {
        const until = performance.now() + 450;
        while (performance.now() < until) {
          seen.add(`${below() ? "under" : "beside"} ${Math.round(button.getBoundingClientRect().width)} ${Math.round(field.getBoundingClientRect().width)}`);
          await new Promise((resolve) => requestAnimationFrame(resolve));
        }
        if (step < sendSteps.length) {
          expect(button.dataset.status).toBe(sendSteps[step - 1]!.send);
          canvas.getByRole("button", { name: "Next step" }).click();
        }
      }
      watcher.disconnect();
      expect([...seen]).toHaveLength(1);
      expect([...fits]).toHaveLength(1);
    } finally {
      root.style.fontSize = "";
    }
  },
});
export const Send320: Story = keepsItsPlace(320, 100);
export const Send375: Story = keepsItsPlace(375, 100);
export const Send390: Story = keepsItsPlace(390, 100);
export const Send320Large: Story = keepsItsPlace(320, 200);
export const Send375Large: Story = keepsItsPlace(375, 200);
export const Send390Large: Story = keepsItsPlace(390, 200);
