export type ColorSchemeInput = "light" | "dark" | null | undefined;

export function resolveColorScheme(scheme: ColorSchemeInput): "light" | "dark" {
  return scheme === "dark" ? "dark" : "light";
}
