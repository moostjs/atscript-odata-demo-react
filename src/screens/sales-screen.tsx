// What the cafés ordered, in totals: charts that filter each other and the groups under them, from one entity set. The
// service adds up every number ($apply). Which fields make groups and which are added up is marked in
// src/model/roastery.ui.as. https://ui.atscript.dev/tables/totals, https://ui.atscript.dev/tables/charts
import { AsAnalyticalTable, AsChart, AsFilters, AsKpis, AsTableRoot, useTable, type KpiTile, type TableGroupingInput } from "@atscript/react-table";

import * as roastery from "../generated/roastery.as";
import { useListAddress } from "../lib/tables";
import { odata } from "../odata";

const GROUPING: TableGroupingInput = { by: ["country_code", "cafe_ID", "orderMonth"] };

/** One goal for all orders, so none for a part of them. */
const goal: KpiTile["target"] = ({ currency, filters, search, hasOtherConditions }) =>
  currency === "EUR" && Object.keys(filters).length === 0 && !search && !hasOtherConditions ? 110_000 : undefined;
// With a period in the filter each number is compared with the period before it: this month so far with the same days of
// last month. An average or a number of cafés is neither good nor bad. https://ui.atscript.dev/tables/kpis
const TILES: KpiTile[] = [
  { total: "total", label: "Revenue", better: "more", target: goal },
  { total: { fn: "count", field: "*" }, label: "Orders", better: "more" },
  { total: { fn: "avg", field: "total" }, label: "Average order" },
  { total: { fn: "countDistinct", field: "cafe_ID" }, label: "Cafés" },
];

export function SalesScreen() {
  const table = useTable({
    url: odata.urlOf(roastery.Order),
    ...useListAddress(), // filters, groups and totals live in the URL
    forceFilters: { status_code: { $ne: "X" } }, // a cancelled order is no sale
    defaultGrouping: GROUPING,
    defaultFilterFields: ["orderDate", "country_code", "cafe_ID"],
    defaultColumnNames: ["ID", "status_code", "cafe_ID", "country_code", "orderDate", "total"], // of the orders behind a group
    queryRows: false,
  });
  return (
    <AsTableRoot table={table}>
      <title>Sales · Roastery</title>
      <div className="page">
        <header className="page-hd">
          <h1>Sales</h1>
          <p>What the cafés ordered, without cancelled orders.</p>
        </header>
        <div className="sales">
          <section className="card layer-0 sales-filters">
            <AsFilters />
            <button type="button" className="more-filters" onClick={() => table.showConfigDialog("filters")}>
              + More filters
            </button>
          </section>
          <AsKpis compare="before" date="orderDate" tiles={TILES} />
          <div className="as-page-charts">
            <AsChart by="orderMonth" total="total" type="bars" label="Revenue by month" />
            <AsChart by="country_code" total="total" label="Revenue by country" />
            <AsChart by="cafe_ID" total="total" limit={8} label="Best cafés" />
            <AsChart by="status_code" total={{ fn: "count", field: "*" }} type="donut" label="Orders by status" />
          </div>
          <section className="card layer-0 sales-groups">
            <AsAnalyticalTable label="Sales by group" />
          </section>
        </div>
      </div>
    </AsTableRoot>
  );
}
