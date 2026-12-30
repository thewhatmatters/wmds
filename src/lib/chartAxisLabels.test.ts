import { describe, expect, it } from "vitest";
import { chartAxisValueFormatter, chartFormatAxisValue } from "./chartTheme";

const labels = (values: number[]) => values.map(chartAxisValueFormatter(values));

describe("the default labels of a value axis", () => {
  it.each([
    [[10_010, 10_020, 10_030, 10_040], "10.01K 10.02K 10.03K 10.04K"],
    [[1_204_000, 1_204_500, 1_205_000, 1_205_500, 1_206_000], "1.204M 1.2045M 1.205M 1.2055M 1.206M"],
    [[1_204_000, 1_205_000, 1_206_000], "1.204M 1.205M 1.206M"],
    [[12_250, 12_300, 12_350], "12.25K 12.3K 12.35K"],
    [[9_990, 9_995, 10_000, 10_005], "9,990 9,995 10K 10.01K"],
    [[-10_020, -10_010], "-10.02K -10.01K"],
  ])("gives short numbers just enough decimals to differ: %j", (values, want) => {
    expect(labels(values).join(" ")).toBe(want);
  });

  it.each([
    [[0, 2_000, 4_000, 6_000]],
    [[0, 5_000, 10_000, 15_000]],
    [[14_000, 14_500, 15_000]],
    [[10_250, 10_500, 10_750]],
    [[0, 500_000, 1_000_000, 1_500_000]],
    [[10_000]],
    [[]],
    [[Number.NaN, 10_000]],
  ])("leaves labels that differ already as they were: %j", (values) => {
    expect(labels(values)).toEqual(values.map((value) => chartFormatAxisValue(value)));
  });
});
