import type { Place } from "./types";

/** Made-up trips to real places, for the public demo. */
export const samplePlaces: Place[] = [
  { id: 1, slug: "pokhara", name: "Phewa Lake, Pokhara", description: "Boats in the morning, before the clouds cover Machhapuchhre.", lat: 28.2096, long: 83.9556, visits: [
    { id: 11, name: "Long weekend with friends", description: "Rowed to the island temple, then walked up to the Peace Pagoda.", startDate: "2026-10-23", endDate: "2026-10-26" },
    { id: 12, name: "First visit", description: null, startDate: "2023-03-10", endDate: "2023-03-12" },
  ] },
  { id: 2, slug: "namche", name: "Namche Bazaar", description: "The last big market town on the way to Everest Base Camp.", lat: 27.8069, long: 86.714, visits: [
    { id: 21, name: "Khumbu trek", description: "Two rest days here to get used to the height.", startDate: "2025-04-18", endDate: "2025-04-21" },
  ] },
  { id: 3, slug: "bhaktapur", name: "Bhaktapur Durbar Square", description: "Brick lanes, potters, and the best yoghurt in the valley.", lat: 27.6722, long: 85.4281, visits: [
    { id: 31, name: "Day trip", description: "Arrived early, before the tour buses.", startDate: "2026-05-02", endDate: "2026-05-02" },
  ] },
  { id: 4, slug: "lumbini", name: "Lumbini", description: "Birthplace of the Buddha. Hire a bicycle to see the monasteries.", lat: 27.4697, long: 83.2759, visits: [
    { id: 41, name: "Winter trip south", description: null, startDate: "2024-12-28", endDate: "2024-12-30" },
  ] },
  { id: 5, slug: "chitwan", name: "Chitwan National Park", description: "Rhinos, gharials and a very early start.", lat: 27.5291, long: 84.3542, visits: [
    { id: 51, name: "Safari", description: "Saw four rhinos from the canoe.", startDate: "2025-11-07", endDate: "2025-11-09" },
  ] },
  { id: 6, slug: "rara", name: "Rara Lake", description: "Nepal's largest lake. Best in October or April.", lat: 29.5275, long: 82.0897, visits: [] },
  { id: 7, slug: "lo-manthang", name: "Lo Manthang, Mustang", description: "Walled town in the high desert. Needs a permit.", lat: 29.1833, long: 83.9556, visits: [] },
  { id: 8, slug: "ilam", name: "Ilam tea gardens", description: "Sunrise over Kanchenjunga from Shree Antu.", lat: 26.9112, long: 87.9236, visits: [] },
];
