import { createUuid } from "../uuid";

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe("createUuid", () => {
  it("U-0.2 produces valid v4 format", () => {
    const id = createUuid();
    expect(id).toMatch(UUID_V4_REGEX);
  });
});
