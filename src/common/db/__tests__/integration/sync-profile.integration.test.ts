import * as Localization from "expo-localization";

import { ensureProfile } from "../../ensure-profile";
import { syncProfileTimezone } from "../../sync-profile-timezone";
import * as toUtcIsoModule from "../../../utils/to-utc-iso";
import { createMigratedTestDb } from "./test-db";

const mockedGetCalendars = Localization.getCalendars as jest.Mock;

describe("syncProfileTimezone integration", () => {
  describe("I-1.1", () => {
    it("updates user_profile.timezone when device zone changes", async () => {
      const toUtcIsoSpy = jest
        .spyOn(toUtcIsoModule, "toUtcIso")
        .mockReturnValueOnce("2026-06-12T10:00:00.000Z")
        .mockReturnValueOnce("2026-06-12T11:00:00.000Z");

      mockedGetCalendars.mockReturnValue([{ timeZone: "America/New_York" }]);

      const { db, sqlite } = createMigratedTestDb("sync-profile");

      await ensureProfile(db);
      const before = await syncProfileTimezone(db);
      expect(before.timezone).toBe("America/New_York");

      mockedGetCalendars.mockReturnValue([{ timeZone: "Europe/London" }]);

      const after = await syncProfileTimezone(db);
      expect(after.timezone).toBe("Europe/London");
      expect(after.updatedAt).toBe("2026-06-12T11:00:00.000Z");

      const row = sqlite
        .prepare("SELECT timezone, updated_at FROM user_profile LIMIT 1")
        .get() as { timezone: string; updated_at: string };

      expect(row.timezone).toBe("Europe/London");
      expect(row.updated_at).toBe("2026-06-12T11:00:00.000Z");

      sqlite.close();
      toUtcIsoSpy.mockRestore();
    });
  });
});
