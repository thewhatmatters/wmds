import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../components/atoms/Button/Button";
import {
  Toaster,
  toast,
} from "../components/organisms/Toast/Toast";

const meta = {
  title: "Internal/Interactions/Toast",
  tags: ["test", "!dev", "!autodocs"],
  parameters: {
    docs: { disable: true },
    wmdsLayout: "centered",
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function ActionFixture() {
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    toast.dismiss();
    return () => toast.dismiss();
  }, []);

  return (
    <>
      <Button
        onClick={() =>
          toast.add({
            title: "Post hidden",
            description: "The post was removed from your shareable kit.",
            duration: null,
            action: {
              label: "Undo",
              onClick: () => setRestored(true),
            },
          })
        }
      >
        Hide post
      </Button>
      {restored ? <p>Post restored</p> : null}
      <Toaster position="top-right" />
    </>
  );
}

export const ActionAndDismiss: Story = {
  name: "Toast — action and dismiss",
  render: () => <ActionFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /hide post/i }));

    const region = within(document.body).getByRole("region", {
      name: /notifications/i,
    });
    const viewport = within(region).getByRole("list");
    expect(region).toHaveAttribute("data-position", "top-right");
    expect(within(viewport).getByRole("status")).toHaveTextContent(
      /post hidden/i,
    );

    await userEvent.click(
      within(viewport).getByRole("button", { name: /undo/i }),
    );

    await waitFor(() => {
      expect(canvas.getByText(/post restored/i)).toBeVisible();
      expect(within(viewport).queryByRole("status")).not.toBeInTheDocument();
    });
  },
};

function StackFixture() {
  useEffect(() => {
    toast.dismiss();
    return () => toast.dismiss();
  }, []);

  return (
    <>
      <Button
        onClick={() => {
          ["First", "Second", "Third"].forEach((title) =>
            toast.add({ title, tone: "info", duration: null }),
          );
        }}
      >
        Add stack
      </Button>
      <Toaster position="top-center" maxVisible={2} />
    </>
  );
}

export const StackAndPlacement: Story = {
  name: "Toast — stack and placement",
  render: () => <StackFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /add stack/i }));

    const region = within(document.body).getByRole("region", {
      name: /notifications/i,
    });
    const viewport = within(region).getByRole("list");
    const notifications = Array.from(viewport.children);

    expect(region).toHaveAttribute("data-position", "top-center");
    expect(notifications).toHaveLength(2);
    expect(notifications[0]).toHaveTextContent("Third");
    expect(notifications[1]).toHaveTextContent("Second");
    expect(within(viewport).getAllByRole("status")).toHaveLength(1);
    expect(notifications[1]).toHaveAttribute("aria-hidden", "true");
    expect(notifications[1]).toHaveAttribute("inert");
    await settledToast(region);
  },
};

/** Waits until the newest toast has finished entering, so contrast is checked at rest. */
async function settledToast(region: HTMLElement) {
  await waitFor(() => {
    const items = region.querySelectorAll("li");
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.getAnimations({ subtree: true })).toHaveLength(0);
    }
    // Motion drives some values from script: the newest toast and its content are fully in.
    const newest = items[0]!;
    expect(getComputedStyle(newest).opacity).toBe("1");
    expect(getComputedStyle(newest.firstElementChild as HTMLElement).opacity).toBe("1");
  });
}

/**
 * The stack sits in a labelled region (a `section` on `body`), so axe's `region` rule passes on any
 * page with a toast. The full page is checked; the story's own canvas is not a landmark, so only
 * results inside the Toaster count.
 */
export const RegionLandmark: Story = {
  name: "Toast — region landmark",
  render: () => <StackFixture />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /add stack/i }));

    const region = within(document.body).getByRole("region", {
      name: /notifications/i,
    });
    expect(region.tagName).toBe("SECTION");
    expect(region.parentElement).toBe(document.body);
    await settledToast(region);

    const { default: axe } = await import("axe-core");
    const results = await axe.run(document, {
      runOnly: {
        type: "rule",
        values: ["region", "list", "listitem", "aria-allowed-role", "aria-hidden-focus"],
      },
    });
    const inToaster = results.violations.filter((violation) =>
      violation.nodes.some((node) =>
        node.target.some((selector) => {
          const element =
            typeof selector === "string" ? document.querySelector(selector) : null;
          return element != null && (region.contains(element) || element.contains(region));
        }),
      ),
    );
    expect(inToaster.map((violation) => violation.id)).toEqual([]);
  },
};
