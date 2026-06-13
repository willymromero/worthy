import { toUtcIso } from "@/common/utils/to-utc-iso";

import { createMigratedTestDb } from "@/common/db/__tests__/integration/test-db";
import {
  createScheduleBlock,
  deleteScheduleBlock,
  getScheduleBlocks,
  updateScheduleBlock,
} from "../../crud-schedule-block";

describe("schedule-block API integration", () => {
  describe("I-5.1", () => {
    it("creates a block and reads back all fields including color", async () => {
      const { db } = createMigratedTestDb("i-5-1");
      const instant = new Date("2026-06-12T10:00:00.000Z");

      const created = await createScheduleBlock(
        db,
        {
          weekday: 1,
          startHour: 7,
          endHour: 8,
          label: "Workout",
          color: "#43A047",
        },
        instant,
      );

      const blocks = await getScheduleBlocks(db);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toEqual(created);
      expect(blocks[0].color).toBe("#43A047");
    });
  });

  describe("I-5.2", () => {
    it("updates a block and refreshes updatedAt in UTC", async () => {
      const { db } = createMigratedTestDb("i-5-2");
      const created = await createScheduleBlock(db, {
        weekday: 1,
        startHour: 7,
        endHour: 8,
        label: "Workout",
        color: "#43A047",
      });

      const updatedAt = toUtcIso(new Date("2026-06-12T12:00:00.000Z"));
      const updated = await updateScheduleBlock(
        db,
        created.id,
        {
          weekday: 1,
          startHour: 7,
          endHour: 8,
          label: "Morning workout",
          color: "#66BB6A",
        },
        new Date("2026-06-12T12:00:00.000Z"),
      );

      expect(updated.label).toBe("Morning workout");
      expect(updated.color).toBe("#66BB6A");
      expect(updated.updatedAt).toBe(updatedAt);
      expect(updated.updatedAt.endsWith("Z")).toBe(true);
      expect(updated.createdAt).toBe(created.createdAt);
    });
  });

  describe("I-5.3", () => {
    it("deletes a block so it no longer appears in reads", async () => {
      const { db } = createMigratedTestDb("i-5-3");
      const created = await createScheduleBlock(db, {
        weekday: 1,
        startHour: 7,
        endHour: 8,
        label: "Workout",
        color: "#43A047",
      });

      await deleteScheduleBlock(db, created.id);

      expect(await getScheduleBlocks(db)).toEqual([]);
    });
  });
});
