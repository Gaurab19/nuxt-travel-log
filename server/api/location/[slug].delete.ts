import { deleteLocation } from "../../../lib/queries/location";
import { requireOwnLocation } from "../../../utils/api";
import { defineAuthenticatedEventHandler } from "../../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  await deleteLocation((await requireOwnLocation(event)).id);
  return { deleted: true };
});
