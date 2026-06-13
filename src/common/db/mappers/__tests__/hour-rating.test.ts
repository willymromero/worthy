import { fromHourRating, toHourRating } from "../../mappers/hour-rating";
import type { HourRating } from "../../types";

describe("hour-rating mappers", () => {
  it("AC-0.6 maps snake_case row to camelCase domain", () => {
    const row = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      date: "2026-06-12",
      hour: 14,
      worth: 1 as 0 | 1,
      timezone: "America/New_York",
      created_at: "2026-06-12T18:00:00.000Z",
      updated_at: "2026-06-12T18:30:00.000Z",
    };

    // Drizzle returns camelCase column keys from schema definition
    const domain = toHourRating({
      id: row.id,
      date: row.date,
      hour: row.hour,
      worth: row.worth,
      timezone: row.timezone,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });

    expect(domain).toEqual({
      id: row.id,
      date: row.date,
      hour: row.hour,
      worth: 1,
      timezone: row.timezone,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    } satisfies HourRating);
  });

  it("AC-0.6 maps camelCase domain to insert shape", () => {
    const domain: HourRating = {
      id: "550e8400-e29b-41d4-a716-446655440000",
      date: "2026-06-12",
      hour: 14,
      worth: 0,
      timezone: "America/New_York",
      createdAt: "2026-06-12T18:00:00.000Z",
      updatedAt: "2026-06-12T18:30:00.000Z",
    };

    expect(fromHourRating(domain)).toEqual(domain);
  });
});
