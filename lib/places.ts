import type { Place, Visit } from "./types";

const DAY = 24 * 60 * 60 * 1000;

/** Today where the user is, as YYYY-MM-DD. */
export function today(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, "0")).join("-");
}

/** A place counts as visited once a visit has started. A trip next month doesn't count yet. */
export function isVisited(place: Place, day = today()) {
  return place.visits.some(({ startDate }) => startDate <= day);
}

/** Days spent travelling so far. A day covered by two visits counts once. */
export function daysTravelled(places: Place[], day = today()) {
  const days = new Set<number>();
  for (const { startDate, endDate } of places.flatMap(({ visits }) => visits)) {
    const last = Date.parse(endDate < day ? endDate : day);
    for (let time = Date.parse(startDate); time <= last; time += DAY)
      days.add(time);
  }
  return days.size;
}

export type PlaceFilter = "all" | "visited" | "wishlist";

export function filterPlaces(places: Place[], filter: PlaceFilter, search = "", day = today()) {
  const words = search.trim().toLowerCase();
  return places.filter((place) => {
    if (filter !== "all" && isVisited(place, day) !== (filter === "visited"))
      return false;
    return [place.name, place.description, ...place.visits.map(({ name }) => name)].some(text => text?.toLowerCase().includes(words));
  });
}

const formatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatVisitDates({ startDate, endDate }: Pick<Visit, "startDate" | "endDate">) {
  const start = formatter.format(Date.parse(startDate));
  return startDate === endDate ? start : `${start} to ${formatter.format(Date.parse(endDate))}`;
}
