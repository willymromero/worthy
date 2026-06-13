import { z } from "zod";

export const weekdaySchema = z.number().int().min(0).max(6);

export const startHourSchema = z.number().int().min(0).max(23);

export const endHourSchema = z.number().int().min(1).max(24);

export const blockColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be #RRGGBB hex");

export const scheduleBlockInputSchema = z.object({
  weekday: weekdaySchema,
  startHour: startHourSchema,
  endHour: endHourSchema,
  label: z.string().trim().min(1),
  color: blockColorSchema,
});

export type ScheduleBlockInput = z.infer<typeof scheduleBlockInputSchema>;
