import { migrate } from "drizzle-orm/libsql/migrator";
import { createApp, createRouter, defineEventHandler, toWebHandler } from "h3";
import { rm } from "node:fs/promises";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";

import type { UserWithId } from "../lib/auth";

import db from "../lib/db";
import { location, user } from "../lib/db/schema";
import env from "../lib/env";
import listLocations from "../server/api/location";
import createLocation from "../server/api/location.post";

const app = createApp();
// Stands in for server/middleware/auth.ts, which reads the user from the session.
app.use(defineEventHandler((event) => {
  const id = Number(event.headers.get("x-test-user"));
  if (id)
    event.context.user = { id } as UserWithId;
}));
app.use(createRouter()
  .get("/api/location", listLocations)
  .post("/api/location", createLocation));
const handle = toWebHandler(app);

const pokhara = { name: "Pokhara", description: "Lakeside", lat: 28.2096, long: 83.9856 };

function request(method: "GET" | "POST", userId?: number, body?: unknown) {
  const headers = new Headers({ "content-type": "application/json" });
  if (userId)
    headers.set("x-test-user", String(userId));
  return handle(new Request("http://localhost/api/location", { method, headers, body: body ? JSON.stringify(body) : undefined }));
}

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "lib/db/migrations" });
  await db.insert(user).values([1, 2].map(id => ({
    id,
    name: `User ${id}`,
    email: `user${id}@example.com`,
    emailVerified: true,
    createdAt: 0,
    updatedAt: 0,
  })));
});

beforeEach(async () => {
  await db.delete(location);
});

afterAll(async () => {
  db.$client.close();
  await rm(env.TURSO_DATABASE_URL.replace("file:", ""), { force: true });
});

it("a visitor who isn't signed in can't read or add locations", async () => {
  expect((await request("GET")).status).toBe(401);
  expect((await request("POST", undefined, pokhara)).status).toBe(401);
});

it("a saved location is returned to its owner and nobody else", async () => {
  expect((await request("POST", 1, pokhara)).status).toBe(200);

  const mine = await (await request("GET", 1)).json();
  expect(mine.data).toHaveLength(1);
  expect(mine.data[0]).toMatchObject({ ...pokhara, slug: "pokhara", userId: 1 });
  expect((await (await request("GET", 2)).json()).data).toEqual([]);
});

it("invalid coordinates are rejected with a message for the field", async () => {
  const response = await request("POST", 1, { ...pokhara, lat: 91 });
  expect(response.status).toBe(422);
  expect((await response.json()).data).toHaveProperty("lat");
});

it("the same name can't be saved twice by one user", async () => {
  await request("POST", 1, pokhara);
  expect((await request("POST", 1, pokhara)).status).toBe(409);
});

it("two users can save the same name and get different slugs", async () => {
  await request("POST", 1, pokhara);
  const response = await request("POST", 2, pokhara);
  expect(response.status).toBe(200);
  expect((await response.json()).slug).toMatch(/^pokhara-[a-z0-9]{5}$/);
});

it("the same location sent twice at once is saved once, and the other gets a 409", async () => {
  const responses = await Promise.all([request("POST", 1, pokhara), request("POST", 1, pokhara)]);
  expect(responses.map(({ status }) => status).sort()).toEqual([200, 409]);
  expect(await db.select().from(location)).toHaveLength(1);
});
