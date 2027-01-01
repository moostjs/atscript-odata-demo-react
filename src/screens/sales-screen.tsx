// What the cafés ordered, in totals: charts that filter each other and the groups under them, from one entity set. The
// service adds up every number ($apply). Which fields make groups and which are added up is marked in
// src/model/roastery.ui.as. https://ui.atscript.dev/tables/totals, https://ui.atscript.dev/tables/charts
import {
  AsAnalyticalTable,
  AsChart,
  AsExportButton,
  AsFilters,
  AsKpis,
  AsPresetPicker,
  AsTableRoot,
  STANDARD_PRESET_ID,
  browserPresets,
  useTable,
  type AsPresetConfig,
  type ChartTotalChoice,
  type KpiTile,
  type TableGroupingInput,
} from "@atscript/react-table";
import { useNavigate } from "react-router";

import * as roastery from "../generated/roastery.as";
import { useListAddress } from "../lib/tables";
import { odata } from "../odata";

const GROUPING: TableGroupingInput = { by: ["country_code", "cafe_ID", "orderMonth"] };

// The views of the page: ours, and those the visitor saves. A view decides how the table starts, "Standard" at first; a
// link with filters is applied after it. https://ui.atscript.dev/tables/presets
const START = {
  filters: ["orderDate", "country_code", "cafe_ID"], // the fields in the filter bar
  columns: { columnNames: ["ID", "status_code", "cafe_ID", "country_code", "orderDate", "total"] }, // of the orders behind a group
  sorters: [{ field: "orderDate", direction: "desc" as const }], // the newest order first
};
const PRESET: AsPresetConfig = {
  app: "roastery",
  tableKey: "sales",
  // What the visitor saves stays in this browser: another device does not have it, and Safari deletes it after 7 days of
  // use without a visit. https://ui.atscript.dev/tables/browser-presets
  store: browserPresets(),
  systemPresets: [
    { id: STANDARD_PRESET_ID, label: "Standard", content: START },
    {
      id: "month",
      label: "This month",
      content: { ...START, filterOps: { orderDate: [{ type: "eq", value: ["month"] }] } },
    },
    {
      id: "germany",
      label: "Germany by café",
      content: {
        ...START,
        filterOps: { country_code: [{ type: "eq", value: ["DE"] }] },
        grouping: { by: ["cafe_ID", "orderMonth"] },
      },
    },
  ],
};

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
// The title of the first chart is a menu with these, in the words of the tiles. The choice is in the address and in a
// saved view, by the chart's `name`. https://ui.atscript.dev/tables/charts#choices
const CHART_TOTALS: ChartTotalChoice[] = [
  { total: "total", label: "Revenue" },
  { total: { fn: "count", field: "*" }, label: "Orders" },
  { total: { fn: "avg", field: "total" }, label: "Average order" },
];

export function SalesScreen() {
  const navigate = useNavigate();
  const table = useTable({
    url: odata.urlOf(roastery.Order),
    ...useListAddress(), // filters, groups and totals live in the URL
    forceFilters: { status_code: { $ne: "X" } }, // a cancelled order is no sale
    defaultGrouping: GROUPING,
    preset: PRESET,
    queryRows: false, // the page shows totals; the orders of a group are read when it opens
    onMainAction: (row) => navigate(`/orders/${row.ID}`), // a click on an order in a group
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
            <AsPresetPicker />
            {/* on a phone one line that says what is on: https://ui.atscript.dev/tables/filtering#fold */}
            <AsFilters fold />
            <button type="button" className="more-filters" onClick={() => table.showConfigDialog("filters")}>
              + More filters
            </button>
            {/* the groups with all their levels, also the closed ones; the dialog offers the orders too */}
            <AsExportButton format="xlsx" content="groups" filename="sales" totals filters pageSize={200} />
          </section>
          <AsKpis compare="before" date="orderDate" tiles={TILES} />
          <div className="as-page-charts">
            {/* the service has the month as a text, "2026-12": `period` says so, and the chart keeps the order of time */}
            <AsChart name="main" by={{ field: "orderMonth", period: "month" }} totalChoices={CHART_TOTALS} />
            <AsChart by="country_code" total="total" label="Revenue by country" />
            <AsChart by="cafe_ID" total="total" limit={8} label="Best cafés" />
            <AsChart by="status_code" total={{ fn: "count", field: "*" }} type="donut" label="Orders by status" />
          </div>
          <section className="card layer-0 sales-groups">
            {/* the last level opens its first orders in the table, "All … rows" the rest in a dialog.
                https://ui.atscript.dev/tables/totals#rows-inside */}
            <AsAnalyticalTable label="Sales by group" groupRows="inside" />
          </section>
        </div>
      </div>
    </AsTableRoot>
  );
}
