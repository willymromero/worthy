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
