import type { userProfile } from "../../../../db/schema";

import type { UserProfile } from "../types";

type UserProfileRow = typeof userProfile.$inferSelect;
type UserProfileInsert = typeof userProfile.$inferInsert;

export function toUserProfile(row: UserProfileRow): UserProfile {
  return {
    id: row.id,
    createdAt: row.createdAt,
    timezone: row.timezone,
    locale: row.locale ?? null,
    weekStartsOn: row.weekStartsOn,
    updatedAt: row.updatedAt,
  };
}

export function fromUserProfile(profile: UserProfile): UserProfileInsert {
  return {
    id: profile.id,
    createdAt: profile.createdAt,
    timezone: profile.timezone,
    locale: profile.locale,
    weekStartsOn: profile.weekStartsOn,
    updatedAt: profile.updatedAt,
  };
}
