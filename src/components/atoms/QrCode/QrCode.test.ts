import { describe, expect, it } from "vitest";
import { qrCodeModuleCount, qrCodePath, qrCodeSvgMarkup } from "./qrCodeStyles";

const grid = (rows: string[]) => rows.map((row) => [...row].map((cell) => cell === "1"));

describe("qrCodePath", () => {
  it("merges each run of dark modules into one rectangle, offset by the quiet zone", () => {
    expect(qrCodePath(grid(["110", "001"]), 4)).toBe("M4 4h2v1h-2zM6 5h1v1h-1z");
  });

  it("draws nothing for an all-light matrix", () => {
    expect(qrCodePath(grid(["000", "000"]))).toBe("");
  });

  it("never goes below a zero quiet zone", () => {
    expect(qrCodePath(grid(["1"]), -3)).toBe("M0 0h1v1h-1z");
  });
});

describe("qrCodeModuleCount", () => {
  it("is the larger of the row count and the longest row", () => {
    expect(qrCodeModuleCount(grid(["101", "1"]))).toBe(3);
    expect(qrCodeModuleCount([])).toBe(0);
  });
});

describe("qrCodeSvgMarkup", () => {
  it("is a standalone dark-on-white SVG with the quiet zone in its viewBox", () => {
    const svg = qrCodeSvgMarkup(grid(["10", "01"]), { size: 512, quietZone: 4, title: "Kit & link" });
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toContain('width="512" height="512" viewBox="0 0 10 10"');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#000000"');
    expect(svg).toContain("<title>Kit &amp; link</title>");
  });
});
