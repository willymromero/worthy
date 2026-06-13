import type { scheduleBlock } from "../../../../db/schema";

import type { ScheduleBlock } from "../types";

type ScheduleBlockRow = typeof scheduleBlock.$inferSelect;
type ScheduleBlockInsert = typeof scheduleBlock.$inferInsert;

export function toScheduleBlock(row: ScheduleBlockRow): ScheduleBlock {
  return {
    id: row.id,
    weekday: row.weekday,
    startHour: row.startHour,
    endHour: row.endHour,
    label: row.label,
    color: row.color,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function fromScheduleBlock(block: ScheduleBlock): ScheduleBlockInsert {
  return {
    id: block.id,
    weekday: block.weekday,
    startHour: block.startHour,
    endHour: block.endHour,
    label: block.label,
    color: block.color,
    createdAt: block.createdAt,
    updatedAt: block.updatedAt,
  };
}
