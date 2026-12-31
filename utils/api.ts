import type { H3Event } from "h3";
import type { ZodType } from "zod";

import { createError, getRouterParam, readBody } from "h3";
import z from "zod";

import type { UserWithId } from "../lib/auth";

import { findOwnLocation } from "../lib/queries/location";

/** Reads the request body, or stops with a 422 that has one message per field. */
export async function readValid<T>(event: H3Event, schema: ZodType<T>): Promise<T> {
  const result = schema.safeParse(await readBody(event).catch(() => undefined));
  if (result.success)
    return result.data;
  throw createError({
    statusCode: 422,
    statusMessage: "Please check the highlighted fields.",
    data: Object.fromEntries(result.error.issues.map(({ path, message }) => [path.join("."), message])),
  });
}

/** The location in the address, if it belongs to the signed-in user. Otherwise a 404, which doesn't reveal that it exists. */
export async function requireOwnLocation(event: H3Event & { context: { user: UserWithId } }) {
  const found = await findOwnLocation(getRouterParam(event, "slug") ?? "", event.context.user.id);
  if (!found)
    throw createError({ statusCode: 404, statusMessage: "Location not found" });
  return found;
}

export function requireVisitId(event: H3Event) {
  const id = z.coerce.number().int().positive().safeParse(getRouterParam(event, "id"));
  if (!id.success)
    throw createError({ statusCode: 404, statusMessage: "Visit not found" });
  return id.data;
}

/** True when the database refused a second location with the same name or slug. */
export function isDuplicateError(error: unknown): boolean {
  const { message, cause } = (error ?? {}) as { message?: string; cause?: unknown };
  return !!message?.includes("UNIQUE constraint failed") || (!!cause && isDuplicateError(cause));
}

export function duplicateName() {
  return createError({
    statusCode: 409,
    statusMessage: "You already have a location with that name.",
    data: { name: "You already have a location with that name" },
  });
}
