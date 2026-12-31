import { findLocationsWithVisits } from "../../lib/queries/location";
import { defineAuthenticatedEventHandler } from "../../utils/define-authenticated-event-handler";

export default defineAuthenticatedEventHandler(async event => ({
  data: await findLocationsWithVisits(event.context.user.id),
}));
