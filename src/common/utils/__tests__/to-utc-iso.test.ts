import { toUtcIso } from "../to-utc-iso";

describe("toUtcIso", () => {
  it("U-0.1 returns string ending in Z", () => {
    expect(toUtcIso()).toMatch(/Z$/);
    expect(toUtcIso(new Date("2026-06-12T14:30:00.000Z"))).toBe(
      "2026-06-12T14:30:00.000Z",
    );
  });
});
