import { eq } from "drizzle-orm";

import { userProfile } from "../../../../../db/schema";
import { initializeAppProfile } from "../../initialize-app-profile";
import { createMigratedTestDb } from "./test-db";

describe("app init integration", () => {
  describe("I-2.1", () => {
    it("initializes profile on empty DB before app is ready", async () => {
      const { db } = createMigratedTestDb("app-init");

      const before = await db.select().from(userProfile);
      expect(before).toHaveLength(0);

      const profile = await initializeAppProfile(db);

      const after = await db.select().from(userProfile);
      expect(after).toHaveLength(1);
      expect(profile.id).toBe(after[0].id);
      expect(profile.timezone).toBeTruthy();
      expect(profile.weekStartsOn).toBe(1);

      const byId = await db
        .select()
        .from(userProfile)
        .where(eq(userProfile.id, profile.id))
        .limit(1);

      expect(byId).toHaveLength(1);
    });
  });
});
