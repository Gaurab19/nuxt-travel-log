import slugify from "slug";

import { LocationInsertSchema } from "../../lib/db/schema/location";
import { createLocation, findLocationByName, findUniqueSlug } from "../../lib/queries/location";
import { duplicateName, isDuplicateError, readValid } from "../../utils/api";
import { defineAuthenticatedEventHandler } from "../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async (event) => {
  const values = await readValid(event, LocationInsertSchema);
  const userId = event.context.user.id;
  if (await findLocationByName(values.name, userId))
    throw duplicateName();
  try {
    return await createLocation(values, await findUniqueSlug(slugify(values.name)), userId);
  }
  catch (error) {
    // Two identical requests can both pass the check above. The database stops the second.
    throw isDuplicateError(error) ? duplicateName() : error;
  }
});
