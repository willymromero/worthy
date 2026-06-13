import type { ScheduleBlock } from "@/common/db/types";

import { getBlocksForHour } from "../get-blocks-for-hour";

const workoutBlock = (overrides: Partial<ScheduleBlock> = {}): ScheduleBlock => ({
  id: "block-1",
  weekday: 1,
  startHour: 7,
  endHour: 9,
  label: "Workout",
  color: "#43A047",
  createdAt: "2026-06-12T10:00:00.000Z",
  updatedAt: "2026-06-12T10:00:00.000Z",
  ...overrides,
});

describe("get-blocks-for-hour", () => {
  describe("U-5.1", () => {
    it("returns blocks for hours in a simple range 7-9", () => {
      const blocks = [workoutBlock()];

      expect(getBlocksForHour(1, 7, blocks).map((block) => block.id)).toEqual(["block-1"]);
      expect(getBlocksForHour(1, 8, blocks).map((block) => block.id)).toEqual(["block-1"]);
      expect(getBlocksForHour(1, 9, blocks)).toEqual([]);
    });
  });

  describe("U-5.2", () => {
    it("covers wrap-around hours 23 through 6 for sleep 23-7", () => {
      const sleep = workoutBlock({
        id: "sleep-1",
        label: "Sleep",
        startHour: 23,
        endHour: 7,
        color: "#5C6BC0",
      });

      const coveredHours = [23, 0, 1, 2, 3, 4, 5, 6];
      for (const hour of coveredHours) {
        expect(getBlocksForHour(1, hour, [sleep]).map((block) => block.id)).toEqual([
          "sleep-1",
        ]);
      }

      expect(getBlocksForHour(1, 7, [sleep])).toEqual([]);
      expect(getBlocksForHour(1, 22, [sleep])).toEqual([]);
    });
  });

  describe("AC-5.7", () => {
    it("returns all overlapping blocks for the same hour", () => {
      const blocks = [
        workoutBlock({ id: "a", label: "A" }),
        workoutBlock({ id: "b", label: "B", color: "#1E88E5" }),
      ];

      expect(getBlocksForHour(1, 7, blocks).map((block) => block.id)).toEqual(["a", "b"]);
    });
  });
});
