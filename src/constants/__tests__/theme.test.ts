import { Colors } from "../colors";
import { MaxContentWidth, Spacing } from "../spacing";
import {
  getScrollIndicatorStyle,
  ScreenContentColumn,
} from "../scroll-layout";

describe("theme constants", () => {
  it("defines matching keys for light and dark palettes", () => {
    expect(Object.keys(Colors.light).sort()).toEqual(Object.keys(Colors.dark).sort());
  });

  describe("U-2.2", () => {
    it("defines a full-bleed scroll content column with horizontal inset", () => {
      expect(ScreenContentColumn).toEqual({
        width: "100%",
        maxWidth: MaxContentWidth,
        alignSelf: "center",
        paddingHorizontal: Spacing.four,
      });
    });
  });

  describe("U-2.3", () => {
    it("maps dark mode to a white iOS scroll indicator", () => {
      expect(getScrollIndicatorStyle("dark")).toBe("white");
    });

    it("maps light mode to a black iOS scroll indicator", () => {
      expect(getScrollIndicatorStyle("light")).toBe("black");
    });

    it("defaults unspecified scheme to a black iOS scroll indicator", () => {
      expect(getScrollIndicatorStyle(null)).toBe("black");
      expect(getScrollIndicatorStyle(undefined)).toBe("black");
    });
  });
});
