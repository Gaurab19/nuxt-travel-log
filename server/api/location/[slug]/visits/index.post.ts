import { VisitInsertSchema } from "../../../../../lib/db/schema/location-log";
import { createVisit } from "../../../../../lib/queries/visit";
import { readValid, requireOwnLocation } from "../../../../../utils/api";
import { defineAuthenticatedEventHandler } from "../../../../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  const place = await requireOwnLocation(event);
  return createVisit(await readValid(event, VisitInsertSchema), place);
});
