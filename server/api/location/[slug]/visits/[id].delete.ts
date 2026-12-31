import { createError } from "h3";

import { deleteVisit } from "../../../../../lib/queries/visit";
import { requireOwnLocation, requireVisitId } from "../../../../../utils/api";
import { defineAuthenticatedEventHandler } from "../../../../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  const { id: locationId } = await requireOwnLocation(event);
  if (!(await deleteVisit(requireVisitId(event), locationId)))
    throw createError({ statusCode: 404, statusMessage: "Visit not found" });
  return { deleted: true };
});
