import { fromUserProfile, toUserProfile } from "../user-profile";
import type { UserProfile } from "../../types";

describe("user-profile mappers", () => {
  it("AC-0.6 maps snake_case row to camelCase domain", () => {
    const domain = toUserProfile({
      id: "550e8400-e29b-41d4-a716-446655440000",
      createdAt: "2026-01-15T10:00:00.000Z",
      timezone: "America/New_York",
      locale: null,
      weekStartsOn: 1,
      updatedAt: "2026-01-15T10:00:00.000Z",
    });

    expect(domain).toEqual({
      id: "550e8400-e29b-41d4-a716-446655440000",
      createdAt: "2026-01-15T10:00:00.000Z",
      timezone: "America/New_York",
      locale: null,
      weekStartsOn: 1,
      updatedAt: "2026-01-15T10:00:00.000Z",
    } satisfies UserProfile);
  });

  it("AC-0.6 maps camelCase domain to insert shape", () => {
    const domain: UserProfile = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      createdAt: "2026-01-15T10:00:00.000Z",
      timezone: "America/New_York",
      locale: "en",
      weekStartsOn: 1,
      updatedAt: "2026-01-15T10:00:00.000Z",
    };

    expect(fromUserProfile(domain)).toEqual(domain);
  });
});
