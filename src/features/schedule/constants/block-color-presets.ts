export const BLOCK_PRESET_KEYS = [
  "sleep",
  "workout",
  "study",
  "work",
  "meals",
  "free",
] as const;

export type BlockPresetKey = (typeof BLOCK_PRESET_KEYS)[number];

export const BLOCK_PRESET_DEFAULT_COLORS: Record<BlockPresetKey, string> = {
  sleep: "#5C6BC0",
  workout: "#43A047",
  study: "#1E88E5",
  work: "#FB8C00",
  meals: "#FDD835",
  free: "#8E24AA",
};

export const BLOCK_COLOR_SWATCHES = [
  "#5C6BC0",
  "#43A047",
  "#1E88E5",
  "#FB8C00",
  "#FDD835",
  "#8E24AA",
  "#E53935",
  "#00ACC1",
  "#6D4C41",
  "#78909C",
  "#EC407A",
  "#7CB342",
] as const;

export function getPresetDefaultColor(preset: BlockPresetKey): string {
  return BLOCK_PRESET_DEFAULT_COLORS[preset];
}
