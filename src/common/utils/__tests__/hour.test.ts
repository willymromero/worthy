import { hourSchema } from "../../validation/hour";

describe("hourSchema", () => {
  it("U-0.3 accepts 0 and 23", () => {
    expect(hourSchema.safeParse(0).success).toBe(true);
    expect(hourSchema.safeParse(23).success).toBe(true);
  });

  it("U-0.3 rejects 24 and -1", () => {
    expect(hourSchema.safeParse(24).success).toBe(false);
    expect(hourSchema.safeParse(-1).success).toBe(false);
  });
});
