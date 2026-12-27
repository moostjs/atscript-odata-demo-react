// The page talks OData v4 to the service itself. Atscript UI's tables and forms get their clients from this factory, by
// the URL that `odata.urlOf(type)` gives; in code, `odata.client(type)` is the client of an entity set, typed by its
// generated type. Calls made together go out together, as one $batch.
// https://odata.atscript.dev/guide/browser-client#typed-clients
import "./model/roastery.ui.as"; // the app's annotate blocks, before the types are used
import { createODataClientFactory } from "@atscript/odata-client";
import { setDefaultClientFactory } from "@atscript/ui";

import * as roastery from "./generated/roastery.as";
import { model } from "./generated/roastery.model.gen";
import { SAVED_VIEWS, SavedViewsClient } from "./lib/saved-views";
import { CoffeeRow } from "./model/coffee-row.as";

export const odata = createODataClientFactory({
  services: [{ baseUrl: "/odata/v4/roastery", model, types: roastery }],
});
// The saved views of a table are not of the service: they stay in the browser.
setDefaultClientFactory((url, options) => (url === SAVED_VIEWS ? new SavedViewsClient() : odata(url, options)));

// Sold on Coffees (src/model/coffee-row.as), which the service doesn't have: the kg of the coffee in the orders that
// weren't cancelled, one aggregate() on OrderItems per page of rows.
// https://odata.atscript.dev/guide/computed-columns
odata.computeHost(CoffeeRow, async (rows, { fields }) => {
  if (!fields.has("soldKg") || rows.length === 0) return;
  const sold = await odata.client(roastery.OrderItem).aggregate({
    filter: { coffee_ID: { $in: rows.map((row) => row.ID!) }, order: { $some: { status_code: { $ne: "X" } } } },
    controls: { $groupBy: ["coffee_ID"], $select: ["coffee_ID", { $fn: "sum", $field: "quantityKg", $as: "kg" }] },
  });
  const kg = new Map(sold.map((group) => [group.coffee_ID, group.kg]));
  for (const row of rows) row.soldKg = kg.get(row.ID!) ?? 0;
});

/** Reads the live $metadata, so the generated types follow the running service. `false`: the service does not answer.
 *  https://odata.atscript.dev/guide/live-metadata */
export const connected = odata.connect().then(
  () => true,
  () => false,
);
