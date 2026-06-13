import { computeContributionCellSize } from "../compute-contribution-cell-size";

describe("computeContributionCellSize", () => {
  it("fills available width across columns", () => {
    expect(computeContributionCellSize(326, 7, 4)).toBe(36);
  });

  it("clamps to the minimum size", () => {
    expect(computeContributionCellSize(100, 12, 4, { min: 18, max: 36 })).toBe(18);
  });

  it("clamps to the maximum size", () => {
    expect(computeContributionCellSize(500, 7, 4, { min: 18, max: 36 })).toBe(36);
  });

  it("returns min for invalid input", () => {
    expect(computeContributionCellSize(0, 7, 4)).toBe(18);
    expect(computeContributionCellSize(326, 0, 4)).toBe(18);
  });
});
