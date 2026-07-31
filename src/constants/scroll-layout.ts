import { MaxContentWidth, Spacing } from "./spacing";

/** Padded, centered content column for full-bleed scroll surfaces. */
export const ScreenContentColumn = {
  width: "100%" as const,
  maxWidth: MaxContentWidth,
  alignSelf: "center" as const,
  paddingHorizontal: Spacing.four,
};

export type ColorSchemeName = "light" | "dark" | null | undefined;

/** iOS scroll indicator color for the active color scheme. */
export function getScrollIndicatorStyle(
  colorScheme: ColorSchemeName,
): "black" | "white" {
  return colorScheme === "dark" ? "white" : "black";
}
