import { int, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

/** App settings — seeded once on first launch (Slice 0). */
export const userProfile = sqliteTable("user_profile", {
  id: text("id").primaryKey(),
  createdAt: text("created_at").notNull(),
  timezone: text("timezone").notNull(),
  locale: text("locale"),
  weekStartsOn: int("week_starts_on").notNull().default(1),
  updatedAt: text("updated_at").notNull(),
});

/**
 * One rating per local wall-clock hour (Slice 3 — Hour Ratings).
 * Audit timestamps are UTC ISO 8601 (`…Z`); `date` + `hour` are local.
 */
export const hourRating = sqliteTable(
  "hour_rating",
  {
    id: text("id").primaryKey(),
    date: text("date").notNull(),
    hour: int("hour").notNull(),
    worth: int("worth").notNull().$type<0 | 1>(),
    timezone: text("timezone").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [unique().on(table.date, table.hour, table.timezone)],
);

/**
 * Recurring weekly plan block (Slice 5 — Schedule Planner).
 * `weekday` 0=Sun … 6=Sat; `end_hour` exclusive (wrap when end < start).
 */
export const scheduleBlock = sqliteTable("schedule_block", {
  id: text("id").primaryKey(),
  weekday: int("weekday").notNull(),
  startHour: int("start_hour").notNull(),
  endHour: int("end_hour").notNull(),
  label: text("label").notNull(),
  color: text("color").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
