const DRAG_EPSILON = 0.5;
export const MAX_TINT_BLEND = 0.55;

export function getSwipeTintProgress(translateX: number, threshold: number): number {
  "worklet";
  if (threshold <= 0) {
    return 0;
  }

  return Math.min(Math.abs(translateX) / threshold, 1);
}

function parseHexColor(hex: string): [number, number, number] {
  "worklet";
  const normalized = hex.replace("#", "").slice(0, 6);

  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}

function toHexColor(red: number, green: number, blue: number): string {
  "worklet";
  const channel = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, "0");

  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

export function lerpHexColors(fromColor: string, toColor: string, progress: number): string {
  "worklet";
  const t = Math.min(Math.max(progress, 0), 1);
  const [fromRed, fromGreen, fromBlue] = parseHexColor(fromColor);
  const [toRed, toGreen, toBlue] = parseHexColor(toColor);

  return toHexColor(
    fromRed + (toRed - fromRed) * t,
    fromGreen + (toGreen - fromGreen) * t,
    fromBlue + (toBlue - fromBlue) * t,
  );
}

export function blendHexColors(baseColor: string, targetColor: string, progress: number): string {
  "worklet";
  const blend = Math.min(Math.max(progress, 0), 1) * MAX_TINT_BLEND;
  const [baseRed, baseGreen, baseBlue] = parseHexColor(baseColor);
  const [targetRed, targetGreen, targetBlue] = parseHexColor(targetColor);

  return toHexColor(
    baseRed + (targetRed - baseRed) * blend,
    baseGreen + (targetGreen - baseGreen) * blend,
    baseBlue + (targetBlue - baseBlue) * blend,
  );
}

export function getCommittedTintColor(
  state: "unrated" | "worth" | "notWorth",
  baseColor: string,
  worthColor: string,
  notWorthColor: string,
): string {
  if (state === "worth") {
    return blendHexColors(baseColor, worthColor, 1);
  }

  if (state === "notWorth") {
    return blendHexColors(baseColor, notWorthColor, 1);
  }

  return baseColor;
}

export function getSwipeTintColor(
  translateX: number,
  threshold: number,
  baseColor: string,
  worthColor: string,
  notWorthColor: string,
  restColor: string,
): string {
  "worklet";
  if (Math.abs(translateX) < DRAG_EPSILON) {
    return restColor;
  }

  const progress = getSwipeTintProgress(translateX, threshold);
  const targetCommitted =
    translateX > 0
      ? blendHexColors(baseColor, worthColor, 1)
      : blendHexColors(baseColor, notWorthColor, 1);

  return lerpHexColors(restColor, targetCommitted, progress);
}
