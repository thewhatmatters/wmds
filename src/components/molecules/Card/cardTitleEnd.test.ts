import { describe, expect, it } from "vitest";
import { splitLongTitleEnd } from "./cardTitleEnd";

describe("splitLongTitleEnd", () => {
  it("parts the last letter of a long last word, with the marks after it", () => {
    expect(splitLongTitleEnd("Supercalifragilisticexpialidocious")).toEqual(["Supercalifragilisticexpialidociou", "s"]);
    expect(splitLongTitleEnd("Your recommendations?")).toEqual(["Your recommendation", "s?"]);
    expect(splitLongTitleEnd("Zugriffsmöglichkeite\u0301")).toEqual(["Zugriffsmöglichkeit", "e\u0301"]);
  });

  it("leaves every other title in one piece", () => {
    for (const title of ["Reach", "Reach week by week", "New reach", "Recommendations by week", "", "تسجيل الاشتراكاتالطويلة", "通知設定通知設定通知設定"]) {
      expect(splitLongTitleEnd(title), title).toBeNull();
    }
  });

  it("loses nothing", () => {
    for (const title of ["Your recommendations", "Top  Administration (organisations)"]) expect(splitLongTitleEnd(title)?.join("")).toBe(title);
  });
});
