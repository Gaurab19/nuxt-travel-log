import { createError } from "h3";

import { VisitInsertSchema } from "../../../../../lib/db/schema/location-log";
import { updateVisit } from "../../../../../lib/queries/visit";
import { readValid, requireOwnLocation, requireVisitId } from "../../../../../utils/api";
import { defineAuthenticatedEventHandler } from "../../../../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  const { id: locationId } = await requireOwnLocation(event);
  const visit = await updateVisit(requireVisitId(event), locationId, await readValid(event, VisitInsertSchema));
  if (!visit)
    throw createError({ statusCode: 404, statusMessage: "Visit not found" });
  return visit;
});
