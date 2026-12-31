import { createError, getHeader, getQuery } from "h3";
import z from "zod";

import type { SearchResult } from "../../lib/types";

import { defineAuthenticatedEventHandler } from "../../utils/define-authenticated-event-handler";

const Results = z.array(z.object({
  place_id: z.number(),
  name: z.string(),
  display_name: z.string(),
  lat: z.coerce.number(),
  lon: z.coerce.number(),
}));

// Looks places up in OpenStreetMap's Nominatim. Its policy allows one request a second and no
// search-as-you-type, so the form only searches when asked: https://operations.osmfoundation.org/policies/nominatim/
export default defineAuthenticatedEventHandler(async (event): Promise<SearchResult[]> => {
  const query = z.string().trim().min(2).max(100).safeParse(getQuery(event).q);
  if (!query.success)
    throw createError({ statusCode: 422, statusMessage: "Type at least two letters to search." });
  try {
    const found = await $fetch("https://nominatim.openstreetmap.org/search", {
      query: { q: query.data, format: "jsonv2", limit: 5 },
      // Names come back in the language of the person searching.
      headers: { "user-agent": "travel-log-app/1.0", "accept-language": getHeader(event, "accept-language") ?? "en" },
      timeout: 8000,
    });
    return Results.parse(found).map(({ place_id, name, display_name, lat, lon }) => (
      { id: place_id, name: name || display_name.split(",")[0]!, detail: display_name, lat, long: lon }
    ));
  }
  catch (error) {
    console.error("Place search failed:", error);
    throw createError({ statusCode: 502, statusMessage: "Place search isn't available right now. You can still click the map." });
  }
});
