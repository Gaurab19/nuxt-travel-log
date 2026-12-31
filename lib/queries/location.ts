import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { customAlphabet } from "nanoid";

import type { InsertLocation } from "./../db/schema/location";

import db from "../db";
import { location } from "../db/schema/location";
import { locationLog } from "../db/schema/location-log";
import { locationLogImage } from "../db/schema/location-log-image";
import { toVisit } from "./visit";

const nanoid = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 5);

/** Finds another location of this user with the same name. */
export async function findLocationByName(name: string, userId: number, exceptId = 0) {
  return db.query.location.findFirst({
    where: and(
      eq(location.name, name),
      eq(location.userId, userId),
      ne(location.id, exceptId),
    ),
  });
}

/** The user's locations, newest first, each with its visits. */
export async function findLocationsWithVisits(userId: number) {
  const [locations, logs] = await Promise.all([
    db.query.location.findMany({
      where: eq(location.userId, userId),
      orderBy: [desc(location.createdAt), desc(location.id)],
    }),
    db.query.locationLog.findMany({
      where: eq(locationLog.userId, userId),
      orderBy: [desc(locationLog.startedAt), desc(locationLog.id)],
    }),
  ]);
  return locations.map(item => ({
    ...item,
    visits: logs.filter(log => log.locationId === item.id).map(toVisit),
  }));
}

export async function findLocationBySlug(slug: string) {
  return db.query.location.findFirst({
    where: eq(location.slug, slug),
  });
}

/** Slugs are unique across all users, so always check whose location it is. */
export async function findOwnLocation(slug: string, userId: number) {
  return db.query.location.findFirst({
    where: and(eq(location.slug, slug), eq(location.userId, userId)),
  });
}

export async function findUniqueSlug(slug: string) {
  let existing = !!(await findLocationBySlug(slug));

  while (existing) {
    const id = nanoid();
    const idSlug = `${slug}-${id}`;
    existing = !!(await findLocationBySlug(idSlug));
    if (!existing) {
      return idSlug;
    }
  }

  return slug;
}

export async function createLocation(insertable: InsertLocation, slug: string, userId: number) {
  const [created] = await db.insert(location).values({
    ...insertable,
    slug,
    userId,
  }).returning();
  return created;
}

/** The slug stays the same, so links to a renamed location keep working. */
export async function updateLocation(id: number, values: InsertLocation) {
  const [updated] = await db.update(location)
    .set({ ...values, description: values.description ?? null })
    .where(eq(location.id, id))
    .returning();
  return updated;
}

/** The database refuses to delete a location that has visits, so they go first, all or nothing. */
export async function deleteLocation(id: number) {
  const logs = db.select({ id: locationLog.id }).from(locationLog).where(eq(locationLog.locationId, id));
  await db.batch([
    db.delete(locationLogImage).where(inArray(locationLogImage.locationLogId, logs)),
    db.delete(locationLog).where(eq(locationLog.locationId, id)),
    db.delete(location).where(eq(location.id, id)),
  ]);
}
