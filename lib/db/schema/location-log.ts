import { int, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import z from "zod";

import { user } from "./auth";
import { location } from "./location";

export const locationLog = sqliteTable("locationLog", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  description: text(),
  startedAt: int().notNull(),
  endedAt: int().notNull(),
  lat: real().notNull(),
  long: real().notNull(),
  userId: int().notNull().references(() => user.id, { onDelete: "cascade" }),
  locationId: int().notNull().references(() => location.id),
  createdAt: int().notNull().$default(() => Date.now()),
  updatedAt: int().notNull().$default(() => Date.now()).$onUpdate(() => Date.now()),
});

const date = z.iso.date("Choose a date");

/** Dates travel as YYYY-MM-DD, so a visit keeps the same days in every time zone. */
export const VisitInsertSchema = z.object({
  name: z.string().trim().min(1, "Give the visit a title").max(100),
  description: z.string().trim().max(1000).nullish(),
  startDate: date,
  endDate: date,
}).refine(({ startDate, endDate }) => endDate >= startDate, {
  path: ["endDate"],
  message: "The last day can't be before the first day",
});

export type InsertVisit = z.infer<typeof VisitInsertSchema>;
