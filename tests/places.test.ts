import { expect, it } from "vitest";

import type { Place } from "../lib/types";

import { daysTravelled, filterPlaces, formatVisitDates, isVisited, today } from "../lib/places";

let id = 0;
function place(name: string, ...dates: [string, string][]): Place {
  return {
    id: ++id,
    slug: name,
    name,
    description: null,
    lat: 0,
    long: 0,
    visits: dates.map(([startDate, endDate]) => ({ id: ++id, name: `Trip to ${name}`, description: null, startDate, endDate })),
  };
}
const day = "2026-06-15";

it("a place is visited once a visit has started, not while it is only planned", () => {
  expect(isVisited(place("a", ["2026-06-15", "2026-06-20"]), day)).toBe(true);
  expect(isVisited(place("a", ["2026-06-16", "2026-06-20"]), day)).toBe(false);
  expect(isVisited(place("a"), day)).toBe(false);
});

it("days travelled counts first and last days, shared days once, and nothing in the future", () => {
  expect(daysTravelled([place("a", ["2026-06-01", "2026-06-03"])], day)).toBe(3);
  expect(daysTravelled([place("a", ["2026-06-01", "2026-06-03"]), place("b", ["2026-06-03", "2026-06-04"])], day)).toBe(4);
  expect(daysTravelled([place("a", ["2026-06-14", "2026-06-20"]), place("b", ["2026-07-01", "2026-07-02"])], day)).toBe(2);
});

it("filters by status, and searches names, notes and visit titles", () => {
  const places = [place("Pokhara", ["2026-01-01", "2026-01-02"]), { ...place("Rara"), description: "Largest lake" }];
  const names = (...args: [Parameters<typeof filterPlaces>[1], string?]) => filterPlaces(places, args[0], args[1], day).map(({ name }) => name);
  expect(names("all")).toEqual(["Pokhara", "Rara"]);
  expect(names("visited")).toEqual(["Pokhara"]);
  expect(names("wishlist")).toEqual(["Rara"]);
  expect(names("all", " LAKE ")).toEqual(["Rara"]);
  expect(names("all", "trip to pok")).toEqual(["Pokhara"]);
});

it("dates read the same in every time zone", () => {
  expect(formatVisitDates({ startDate: "2026-10-18", endDate: "2026-10-21" })).toBe("18 Oct 2026 to 21 Oct 2026");
  expect(formatVisitDates({ startDate: "2026-10-18", endDate: "2026-10-18" })).toBe("18 Oct 2026");
  expect(today(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
});
