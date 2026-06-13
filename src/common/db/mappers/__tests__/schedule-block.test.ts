import { fromScheduleBlock, toScheduleBlock } from "../../mappers/schedule-block";
import type { ScheduleBlock } from "../../types";

describe("schedule-block mappers", () => {
  it("AC-0.6 maps row to domain and back", () => {
    const domain: ScheduleBlock = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      weekday: 1,
      startHour: 7,
      endHour: 8,
      label: "Workout",
      color: "#43A047",
      createdAt: "2026-06-12T18:00:00.000Z",
      updatedAt: "2026-06-12T18:30:00.000Z",
    };

    const row = toScheduleBlock(fromScheduleBlock(domain));
    expect(row).toEqual(domain);
  });
});
