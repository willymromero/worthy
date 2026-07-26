export function hexWithAlpha(hex: string, alpha: number): string {
  const normalized = hex.replace("#", "").slice(0, 6);
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  const clampedAlpha = Math.min(Math.max(alpha, 0), 1);

  return `rgba(${red}, ${green}, ${blue}, ${clampedAlpha})`;
}
