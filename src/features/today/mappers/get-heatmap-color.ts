function parseHexColor(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "").slice(0, 6);

  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}

function toHexColor(red: number, green: number, blue: number): string {
  const channel = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, "0");

  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

function blendHexColors(baseColor: string, targetColor: string, progress: number): string {
  const blend = Math.min(Math.max(progress, 0), 1);
  const [baseRed, baseGreen, baseBlue] = parseHexColor(baseColor);
  const [targetRed, targetGreen, targetBlue] = parseHexColor(targetColor);

  return toHexColor(
    baseRed + (targetRed - baseRed) * blend,
    baseGreen + (targetGreen - baseGreen) * blend,
    baseBlue + (targetBlue - baseBlue) * blend,
  );
}

export function getHeatmapColor(
  worthCount: number,
  unratedColor: string,
  worthColor: string,
): string {
  if (worthCount <= 0) {
    return unratedColor;
  }

  const clampedCount = Math.min(worthCount, 24);
  const progress = clampedCount / 24;

  return blendHexColors(unratedColor, worthColor, progress);
}
