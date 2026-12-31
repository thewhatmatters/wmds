import { scaleLinear } from "@visx/scale";
import { describe, expect, it } from "vitest";
import { chartFormatAxisTick, chartFormatAxisValue } from "./chartTheme";

const labels = (values: readonly number[]) => values.map((value) => chartFormatAxisTick(value));

/** The value a short English label says. */
function said(label: string): number {
  const unit = label.at(-1)!;
  const zeros = { K: 3, M: 6, B: 9, T: 12 }[unit];
  return zeros == null ? Number(label.replaceAll(",", "")) : Number(`${label.slice(0, -1)}e${zeros}`);
}

describe("the default labels of a value axis", () => {
  it.each([
    [[9_950, 10_000, 10_050], "9,950 10K 10.05K"],
    [[9_990, 9_995, 10_000, 10_005], "9,990 9,995 10K 10.005K"],
    [[10_010, 10_020, 10_030, 10_040], "10.01K 10.02K 10.03K 10.04K"],
    [[10_250, 10_500, 10_750], "10.25K 10.5K 10.75K"],
    [[1_204_000, 1_204_500, 1_205_000], "1.204M 1.2045M 1.205M"],
    [[-10_020, -10_005], "-10.02K -10.005K"],
    [[10_000.1, 10_000.3], "10.0001K 10.0003K"],
    [[1_000_000_000_001], "1.000000000001T"],
    [[0, 0.2, 0.4, 0.6, 0.8, 1], "0 0.2 0.4 0.6 0.8 1"],
    [[0.1 + 0.2, 0.7 + 0.1, 3 * 1.1], "0.3 0.8 3.3"],
    [[0.00002, 2_500.5, -0.05], "0.00002 2,500.5 -0.05"],
  ])("say exactly the value of their line, with no more decimals than that takes: %j", (values, want) => {
    expect(labels(values).join(" ")).toBe(want);
  });

  it.each([[[0, 2_000, 4_000, 6_000]], [[0, 5_000, 10_000, 15_000]], [[14_000, 14_500, 15_000]], [[0, 500_000, 1_000_000, 1_500_000]], [[Number.NaN, 10_000]]])(
    "leave numbers that were exact already as they were: %j",
    (values) => {
      expect(labels(values)).toEqual(values.map((value) => chartFormatAxisValue(value)));
    },
  );

  it.each([[9_919, 10_055], [9_985, 10_005], [10_001, 10_004], [98_700, 101_300], [1_203_998, 1_204_003], [999_999_990, 1_000_000_010], [10_000, 10_000.4]])(
    "are exact on the lines a chart draws from %d to %d",
    (low, high) => {
      const ticks = scaleLinear<number>({ domain: [low, high] }).ticks(5);
      expect(ticks.length).toBeGreaterThan(1);
      const short = ticks.filter((tick) => tick >= 10_000);
      expect(labels(short).map(said)).toEqual(short);
    },
  );
});
