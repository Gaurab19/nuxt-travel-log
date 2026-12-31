import { and, eq } from "drizzle-orm";

import type { InsertVisit } from "../db/schema/location-log";

import db from "../db";
import { locationLog } from "../db/schema/location-log";
import { locationLogImage } from "../db/schema/location-log-image";

type LogRow = typeof locationLog.$inferSelect;

const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

/** The part of a stored log that the app shows. */
export function toVisit({ id, name, description, startedAt, endedAt }: LogRow) {
  return { id, name, description, startDate: toDate(startedAt), endDate: toDate(endedAt) };
}

function toColumns({ name, description, startDate, endDate }: InsertVisit) {
  return {
    name,
    description: description || null,
    startedAt: Date.parse(startDate),
    endedAt: Date.parse(endDate),
  };
}

export async function createVisit(visit: InsertVisit, place: { id: number; lat: number; long: number; userId: number }) {
  const [created] = await db.insert(locationLog).values({
    ...toColumns(visit),
    lat: place.lat,
    long: place.long,
    locationId: place.id,
    userId: place.userId,
  }).returning();
  return toVisit(created!);
}

const isVisit = (id: number, locationId: number) => and(eq(locationLog.id, id), eq(locationLog.locationId, locationId));

/** Returns nothing when the location has no such visit. */
export async function updateVisit(id: number, locationId: number, visit: InsertVisit) {
  const [updated] = await db.update(locationLog).set(toColumns(visit)).where(isVisit(id, locationId)).returning();
  return updated && toVisit(updated);
}

/** Returns false when the location has no such visit. */
export async function deleteVisit(id: number, locationId: number) {
  const found = await db.query.locationLog.findFirst({ where: isVisit(id, locationId) });
  if (!found)
    return false;
  await db.batch([
    db.delete(locationLogImage).where(eq(locationLogImage.locationLogId, id)),
    db.delete(locationLog).where(eq(locationLog.id, id)),
  ]);
  return true;
}
