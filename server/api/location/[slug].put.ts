import { LocationInsertSchema } from "../../../lib/db/schema/location";
import { findLocationByName, updateLocation } from "../../../lib/queries/location";
import { duplicateName, isDuplicateError, readValid, requireOwnLocation } from "../../../utils/api";
import { defineAuthenticatedEventHandler } from "../../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  const { id, userId } = await requireOwnLocation(event);
  const values = await readValid(event, LocationInsertSchema);
  if (await findLocationByName(values.name, userId, id))
    throw duplicateName();
  try {
    return await updateLocation(id, values);
  }
  catch (error) {
    throw isDuplicateError(error) ? duplicateName() : error;
  }
});
