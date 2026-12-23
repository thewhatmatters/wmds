import { expect } from "storybook/test";

/** Runs with every `(pointer: coarse)` rule on: the test browser has a mouse. */
export async function onTouch(run: () => void) {
  const changed: Array<[MediaList, string]> = [];
  const visit = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSMediaRule && rule.media.mediaText.includes("pointer: coarse")) {
        changed.push([rule.media, rule.media.mediaText]);
        rule.media.mediaText = rule.media.mediaText.replace("(pointer: coarse)", "(min-width: 0px)");
      }
      if ("cssRules" in rule) visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules);
  try {
    expect(changed.length).toBeGreaterThan(0);
    run();
  } finally {
    for (const [media, text] of changed) media.mediaText = text;
  }
}
