// The orders: the list, with the actions the service offers on each. An order opens on its own page.
import { defineCells, useTable, type AsRow } from "@atscript/react-table";
import { Link, useLocation, useNavigate } from "react-router";

import { ListPage } from "../components/list-page";
import { OrderStatus } from "../components/order-status";
import * as roastery from "../generated/roastery.as";
import { useListAddress } from "../lib/tables";
import { actionToast } from "../lib/toasts";
import { odata } from "../odata";

const columns: (keyof roastery.Order)[] = [
  "ID",
  "status_code",
  "cafe_ID",
  "country_code",
  "orderDate",
  "deliveryDate",
  "total",
];
const filters: (keyof roastery.Order)[] = ["status_code", "country_code", "cafe_ID", "orderDate"];

export function OrdersScreen() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const state = { list: search }; // for the way back from the order's page
  const open = (row: AsRow) => navigate(`/orders/${row.ID}`, { state });

  const table = useTable({
    url: odata.urlOf(roastery.Order),
    ...useListAddress(),
    defaultColumnNames: columns,
    defaultFilterFields: filters,
    defaultSorters: [{ field: "ID", direction: "desc" }], // the newest first: those still to confirm and ship
    onMainAction: open,
    onAction: (action, _ids, result) => actionToast(action, result),
  });

  const cells = defineCells<typeof roastery.Order>({
    ID: ({ row }) => (
      <Link className="named" to={`/orders/${row.ID}`} state={state} onClick={(event) => event.stopPropagation()}>
        {row.ID}
      </Link>
    ),
    status_code: ({ row }) => <OrderStatus order={row} />,
  });

  return (
    <ListPage
      table={table}
      title="Orders"
      lead="Cafés' orders: confirm them, ship them, or cancel them."
      item="order"
      cells={cells}
      onOpen={open}
      onNew={() => navigate("/orders/new", { state })}
    />
  );
}
