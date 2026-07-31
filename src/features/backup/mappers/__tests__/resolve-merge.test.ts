import { resolveMergeEntity } from "../resolve-merge";

describe("resolve-merge", () => {
  describe("U-6.4", () => {
    it("replaces when incoming updatedAt is newer", () => {
      expect(
        resolveMergeEntity(
          { id: "a", updatedAt: "2026-06-12T10:00:00.000Z" },
          { id: "a", updatedAt: "2026-06-12T12:00:00.000Z" },
        ),
      ).toBe("replace");
    });

    it("keeps existing when incoming updatedAt is older", () => {
      expect(
        resolveMergeEntity(
          { id: "a", updatedAt: "2026-06-12T12:00:00.000Z" },
          { id: "a", updatedAt: "2026-06-12T10:00:00.000Z" },
        ),
      ).toBe("keep");
    });

    it("keeps existing on tie", () => {
      expect(
        resolveMergeEntity(
          { id: "a", updatedAt: "2026-06-12T12:00:00.000Z" },
          { id: "a", updatedAt: "2026-06-12T12:00:00.000Z" },
        ),
      ).toBe("keep");
    });
  });
});
