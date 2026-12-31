import { migrate } from "drizzle-orm/libsql/migrator";
import { createApp, createRouter, defineEventHandler, toWebHandler } from "h3";
import { rm } from "node:fs/promises";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

import type { UserWithId } from "../lib/auth";

import db from "../lib/db";
import { location, locationLog, user } from "../lib/db/schema";
import env from "../lib/env";
import listLocations from "../server/api/location";
import createLocation from "../server/api/location.post";
import deleteLocation from "../server/api/location/[slug].delete";
import updateLocation from "../server/api/location/[slug].put";
import deleteVisit from "../server/api/location/[slug]/visits/[id].delete";
import updateVisit from "../server/api/location/[slug]/visits/[id].put";
import createVisit from "../server/api/location/[slug]/visits/index.post";
import search from "../server/api/search";

const app = createApp();
// Stands in for server/middleware/auth.ts, which reads the user from the session.
app.use(defineEventHandler((event) => {
  const id = Number(event.headers.get("x-test-user"));
  if (id)
    event.context.user = { id } as UserWithId;
}));
app.use(createRouter()
  .get("/api/location", listLocations)
  .post("/api/location", createLocation)
  .put("/api/location/:slug", updateLocation)
  .delete("/api/location/:slug", deleteLocation)
  .post("/api/location/:slug/visits", createVisit)
  .put("/api/location/:slug/visits/:id", updateVisit)
  .delete("/api/location/:slug/visits/:id", deleteVisit)
  .get("/api/search", search));
const handle = toWebHandler(app);

const pokhara = { name: "Pokhara", description: "Lakeside", lat: 28.2096, long: 83.9856 };
const dashain = { name: "Dashain trip", description: "Boats and momos", startDate: "2026-10-18", endDate: "2026-10-21" };

function request(method: "GET" | "POST" | "PUT" | "DELETE", userId?: number, body?: unknown, path = "/location") {
  const headers = new Headers({ "content-type": "application/json" });
  if (userId)
    headers.set("x-test-user", String(userId));
  return handle(new Request(`http://localhost/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined }));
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
  await db.delete(locationLog);
  await db.delete(location);
});

afterAll(async () => {
  db.$client.close();
  // Windows can keep the file locked until the process ends. It is only a temporary file.
  await rm(env.TURSO_DATABASE_URL.replace("file:", ""), { force: true }).catch(() => {});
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

async function addPokhara(userId = 1) {
  return (await (await request("POST", userId, pokhara)).json()).slug as string;
}
async function listFor(userId = 1) {
  return (await (await request("GET", userId)).json()).data;
}

it("editing a location saves the changes and keeps its address", async () => {
  const slug = await addPokhara();
  const response = await request("PUT", 1, { ...pokhara, name: "Phewa Lake", lat: 28.21 }, `/location/${slug}`);
  expect(response.status).toBe(200);
  expect(await listFor()).toMatchObject([{ name: "Phewa Lake", lat: 28.21, slug }]);
});

it("a location can keep its own name when edited, but can't take another one's", async () => {
  const slug = await addPokhara();
  await request("POST", 1, { ...pokhara, name: "Mustang" });
  expect((await request("PUT", 1, { ...pokhara, description: "New" }, `/location/${slug}`)).status).toBe(200);
  expect((await request("PUT", 1, { ...pokhara, name: "Mustang" }, `/location/${slug}`)).status).toBe(409);
});

it("visits are saved with a location, newest first, with the same dates", async () => {
  const slug = await addPokhara();
  await request("POST", 1, { ...dashain, name: "Older", startDate: "2024-02-29", endDate: "2024-02-29" }, `/location/${slug}/visits`);
  expect((await request("POST", 1, dashain, `/location/${slug}/visits`)).status).toBe(200);
  expect((await listFor())[0].visits).toMatchObject([dashain, { name: "Older", startDate: "2024-02-29" }]);
});

it.each([
  ["ends before it starts", { endDate: "2026-10-17" }, "endDate"],
  ["has a date that doesn't exist", { startDate: "2026-02-30" }, "startDate"],
  ["has no title", { name: "  " }, "name"],
])("a visit that %s is rejected", async (_, change, field) => {
  const slug = await addPokhara();
  const response = await request("POST", 1, { ...dashain, ...change }, `/location/${slug}/visits`);
  expect(response.status).toBe(422);
  expect((await response.json()).data).toHaveProperty(field);
});

it("a visit can be edited and deleted", async () => {
  const slug = await addPokhara();
  const { id } = await (await request("POST", 1, dashain, `/location/${slug}/visits`)).json();
  await request("PUT", 1, { ...dashain, name: "Tihar trip" }, `/location/${slug}/visits/${id}`);
  expect((await listFor())[0].visits[0].name).toBe("Tihar trip");
  expect((await request("DELETE", 1, undefined, `/location/${slug}/visits/${id}`)).status).toBe(200);
  expect((await listFor())[0].visits).toEqual([]);
});

it("deleting a location deletes its visits and leaves the others", async () => {
  const slug = await addPokhara();
  await request("POST", 1, { ...pokhara, name: "Mustang" });
  await request("POST", 1, dashain, `/location/${slug}/visits`);
  await request("POST", 1, dashain, "/location/mustang/visits");
  expect((await request("DELETE", 1, undefined, `/location/${slug}`)).status).toBe(200);
  expect(await listFor()).toMatchObject([{ name: "Mustang", visits: [{ name: "Dashain trip" }] }]);
  expect(await db.select().from(locationLog)).toHaveLength(1);
});

it("nobody can change another user's locations or visits", async () => {
  const slug = await addPokhara(1);
  const theirs = await addPokhara(2);
  const { id } = await (await request("POST", 1, dashain, `/location/${slug}/visits`)).json();
  const attempts = await Promise.all([
    request("PUT", 2, pokhara, `/location/${slug}`),
    request("DELETE", 2, undefined, `/location/${slug}`),
    request("POST", 2, dashain, `/location/${slug}/visits`),
    request("PUT", 2, dashain, `/location/${slug}/visits/${id}`),
    // Their own location, but a visit that belongs to somebody else's.
    request("PUT", 2, dashain, `/location/${theirs}/visits/${id}`),
    request("DELETE", 2, undefined, `/location/${theirs}/visits/${id}`),
  ]);
  expect(attempts.map(({ status }) => status)).toEqual([404, 404, 404, 404, 404, 404]);
  expect((await request("DELETE", undefined, undefined, `/location/${slug}`)).status).toBe(401);
  expect((await listFor(1))[0].visits).toHaveLength(1);
});

afterEach(() => vi.unstubAllGlobals());

it("place search returns simple results, and says so when the service is down", async () => {
  const lookup = vi.fn().mockResolvedValueOnce([{ place_id: 7, name: "Pokhara", display_name: "Pokhara, Kaski, Nepal", lat: "28.2", lon: "83.9" }]).mockRejectedValueOnce(new Error("down"));
  vi.stubGlobal("$fetch", lookup);
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  expect(await (await request("GET", 1, undefined, "/search?q=pokhara")).json())
    .toEqual([{ id: 7, name: "Pokhara", detail: "Pokhara, Kaski, Nepal", lat: 28.2, long: 83.9 }]);
  expect((await request("GET", 1, undefined, "/search?q=pokhara")).status).toBe(502);
  expect((await request("GET", 1, undefined, "/search?q=a")).status).toBe(422);
  expect((await request("GET", undefined, undefined, "/search?q=pokhara")).status).toBe(401);
  expect(lookup).toHaveBeenCalledTimes(2);
});
