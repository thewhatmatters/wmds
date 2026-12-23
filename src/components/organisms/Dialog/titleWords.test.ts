import { describe, expect, it } from "vitest";
import { titleWords } from "./titleWords";

const words = (text: string) => titleWords(text).map(({ start, end }) => text.slice(start, end));

describe("titleWords", () => {
  it("splits where a line may break", () => {
    expect(words("Disconnect Instagram?")).toEqual(["Disconnect", "Instagram?"]);
    expect(words("Sign-in e-mail/phone — new")).toEqual(["Sign", "in", "e", "mail", "phone", "new"]);
    expect(words("  Réglages des\u00a0données ")).toEqual(["Réglages", "des", "données"]);
  });

  it("scripts written without spaces break anywhere, so they have no word to keep", () => {
    expect(words("通知設定")).toEqual([]);
    expect(words("การตั้งค่า")).toEqual([]);
    expect(words("Instagram の接続")).toEqual(["Instagram"]);
  });
});
