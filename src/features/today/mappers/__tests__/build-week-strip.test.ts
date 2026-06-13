import { buildWeekStrip } from "../build-week-strip";
import { getWeekStart } from "../build-contribution-weeks";

describe("buildWeekStrip", () => {
  const today = "2026-06-12"; // Thursday
  const weekStartsOn = 1; // Monday

  it("builds a single row with seven weekday columns", () => {
    const rows = buildWeekStrip(today, weekStartsOn, {});

    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveLength(7);
  });

  it("marks today and merges worth counts", () => {
    const rows = buildWeekStrip(today, weekStartsOn, {
      [today]: 5,
      "2026-06-10": 2,
    });

    const todayCell = rows[0].find((cell) => cell.date === today);
    const tuesdayCell = rows[0].find((cell) => cell.date === "2026-06-10");

    expect(todayCell?.isToday).toBe(true);
    expect(todayCell?.worthCount).toBe(5);
    expect(tuesdayCell?.worthCount).toBe(2);
  });

  it("uses null padding for future days in the current week", () => {
    const rows = buildWeekStrip(today, weekStartsOn, {});
    const futureCells = rows[0].filter(
      (cell) => cell.date !== null && cell.date > today,
    );
    const nullPadding = rows[0].filter((cell) => cell.date === null);

    expect(futureCells).toHaveLength(0);
    expect(nullPadding.length).toBeGreaterThan(0);
  });

  it("starts the strip on weekStartsOn", () => {
    const rows = buildWeekStrip(today, weekStartsOn, {});
    const firstDate = rows[0].find((cell) => cell.date !== null)?.date;

    expect(firstDate).toBe(getWeekStart(today, weekStartsOn));
  });
});
