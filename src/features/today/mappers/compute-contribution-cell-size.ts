const DEFAULT_MIN = 18;
const DEFAULT_MAX = 36;

type ComputeContributionCellSizeOptions = {
  min?: number;
  max?: number;
};

export function computeContributionCellSize(
  availableWidth: number,
  columnCount: number,
  gap: number,
  opts?: ComputeContributionCellSizeOptions,
): number {
  const min = opts?.min ?? DEFAULT_MIN;
  const max = opts?.max ?? DEFAULT_MAX;

  if (columnCount <= 0 || availableWidth <= 0) {
    return min;
  }

  const totalGap = Math.max(0, columnCount - 1) * gap;
  const raw = Math.floor((availableWidth - totalGap) / columnCount);

  return Math.min(max, Math.max(min, raw));
}
