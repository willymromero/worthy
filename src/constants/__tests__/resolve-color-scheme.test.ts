import { resolveColorScheme } from "../resolve-color-scheme";

describe("resolveColorScheme", () => {
  it("returns dark only for dark", () => {
    expect(resolveColorScheme("dark")).toBe("dark");
  });

  it("returns light for light, null, and undefined", () => {
    expect(resolveColorScheme("light")).toBe("light");
    expect(resolveColorScheme(null)).toBe("light");
    expect(resolveColorScheme(undefined)).toBe("light");
  });
});
