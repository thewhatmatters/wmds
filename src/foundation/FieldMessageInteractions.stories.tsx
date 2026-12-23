import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Checkbox } from "../components/atoms/Checkbox/Checkbox";
import { Input } from "../components/atoms/Input/Input";
import { Radio } from "../components/atoms/Radio/Radio";
import { Switch } from "../components/atoms/Switch/Switch";
import { TextArea } from "../components/atoms/TextArea/TextArea";
import { CheckboxGroup } from "../components/molecules/CheckboxGroup/CheckboxGroup";
import { Combobox } from "../components/molecules/Combobox/Combobox";
import { RadioGroup } from "../components/molecules/RadioGroup/RadioGroup";
import { Search } from "../components/molecules/Search/Search";
import { InlineEdit } from "../components/atoms/InlineEdit/InlineEdit";
import { CodeInput } from "../components/molecules/CodeInput/CodeInput";
import { ErrorSummary } from "../components/molecules/ErrorSummary/ErrorSummary";
import { Progress } from "../components/molecules/Progress/Progress";

/**
 * The message under a field, in every component that draws one (`InputStatusBanner` or its own).
 * Run via `npm run test:interactions`.
 */
const meta = {
  title: "Internal/Interactions/FieldMessage",
  tags: ["test", "!dev", "!autodocs"],
  parameters: { docs: { disable: true }, wmdsLayout: "centered" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const message = "Enter an address like firstname.lastname@example.com.";
const bad = { status: "error", message } as const;

/** A phone's column at 200% text: a word wider than the message's box breaks inside it. */
export const LongWordBreaks: Story = {
  name: "a long word in a message breaks inside its box",
  render: () => (
    <div style={{ width: 256 }} className="flex flex-col gap-4">
      <div data-case="Input">
        <Input label="a" {...bad} />
      </div>
      <div data-case="TextArea">
        <TextArea label="b" {...bad} />
      </div>
      <div data-case="Search">
        <Search label="c" actionLabel="Go" {...bad} />
      </div>
      <div data-case="Checkbox">
        <Checkbox label="d" {...bad} />
      </div>
      <div data-case="CheckboxGroup">
        <CheckboxGroup label="e" values={[]} onValuesChange={() => {}} {...bad}><CheckboxGroup.Item value="1" label="One" /></CheckboxGroup>
      </div>
      <div data-case="Radio">
        <Radio label="f" value="f" {...bad} />
      </div>
      <div data-case="RadioGroup">
        <RadioGroup label="g" value="1" onValueChange={() => {}} {...bad}><RadioGroup.Item value="1" label="One" /></RadioGroup>
      </div>
      <div data-case="Switch">
        <Switch label="h" {...bad} />
      </div>
      <div data-case="Combobox">
        <Combobox label="i" options={[]} {...bad} />
      </div>
      <div data-case="CodeInput">
        <CodeInput aria-label="j" value="" onChange={() => {}} {...bad} />
      </div>
      <div data-case="InlineEdit">
        <InlineEdit label="k" value="Text" onSave={() => {}} {...bad} />
      </div>
      <div data-case="Progress">
        <Progress label="l" value={40} {...bad} onRetry={() => {}} />
      </div>
      <div data-case="ErrorSummary">
        <ErrorSummary errors={[{ field: "m", message }]} focusOnShow={false} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    root.style.fontSize = "200%";
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 500));
      const out: string[] = [];
      for (const place of canvasElement.querySelectorAll<HTMLElement>("[data-case]")) {
        const walker = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
        let found = false;
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!node.textContent!.includes("lastname@example")) continue;
          if (node.parentElement!.closest(".sr-only")) continue;
          found = true;
          const range = document.createRange();
          range.selectNodeContents(node);
          const over = range.getBoundingClientRect().right - place.getBoundingClientRect().right;
          if (over > 0) out.push(`${place.dataset.case} ${Math.round(over)}px`);
        }
        if (!found) out.push(`${place.dataset.case}: no message`);
      }
      expect(out).toEqual([]);
    } finally {
      root.style.fontSize = "";
    }
  },
};
