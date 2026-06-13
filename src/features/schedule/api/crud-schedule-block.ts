import { asc, eq } from "drizzle-orm";

import type { AppDatabase } from "@/common/db/ensure-profile";
import {
  fromScheduleBlock,
  toScheduleBlock,
} from "@/common/db/mappers/schedule-block";
import type { ScheduleBlock } from "@/common/db/types";
import {
  scheduleBlockInputSchema,
  type ScheduleBlockInput,
} from "@/common/validation/schedule-block";
import { toUtcIso } from "@/common/utils/to-utc-iso";
import { createUuid } from "@/common/utils/uuid";
import { scheduleBlock } from "../../../../db/schema";

export async function getScheduleBlocks(
  database: AppDatabase,
): Promise<ScheduleBlock[]> {
  const rows = await database
    .select()
    .from(scheduleBlock)
    .orderBy(asc(scheduleBlock.weekday), asc(scheduleBlock.startHour));

  return rows.map(toScheduleBlock);
}

export async function getScheduleBlocksForWeekday(
  database: AppDatabase,
  weekday: number,
): Promise<ScheduleBlock[]> {
  const rows = await database
    .select()
    .from(scheduleBlock)
    .where(eq(scheduleBlock.weekday, weekday))
    .orderBy(asc(scheduleBlock.startHour));

  return rows.map(toScheduleBlock);
}

export async function createScheduleBlock(
  database: AppDatabase,
  input: ScheduleBlockInput,
  instant: Date = new Date(),
): Promise<ScheduleBlock> {
  const parsed = scheduleBlockInputSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid schedule block");
  }

  const now = toUtcIso(instant);
  const block: ScheduleBlock = {
    id: createUuid(),
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };

  await database.insert(scheduleBlock).values(fromScheduleBlock(block));

  return block;
}

export async function updateScheduleBlock(
  database: AppDatabase,
  id: string,
  input: ScheduleBlockInput,
  instant: Date = new Date(),
): Promise<ScheduleBlock> {
  const parsed = scheduleBlockInputSchema.safeParse(input);

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Invalid schedule block");
  }

  const [existing] = await database
    .select()
    .from(scheduleBlock)
    .where(eq(scheduleBlock.id, id))
    .limit(1);

  if (!existing) {
    throw new Error(`Schedule block not found: ${id}`);
  }

  const current = toScheduleBlock(existing);
  const updated: ScheduleBlock = {
    ...current,
    ...parsed.data,
    updatedAt: toUtcIso(instant),
  };

  await database
    .update(scheduleBlock)
    .set(fromScheduleBlock(updated))
    .where(eq(scheduleBlock.id, id));

  return updated;
}

export async function deleteScheduleBlock(
  database: AppDatabase,
  id: string,
): Promise<void> {
  await database.delete(scheduleBlock).where(eq(scheduleBlock.id, id));
}
