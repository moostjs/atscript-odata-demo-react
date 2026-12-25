// An order on its own page: its actions, its items, one of them in a side sheet, and its details.
import { AsTable, AsTableRoot, useTable, useTableState } from "@atscript/react-table";
import { formatDecimalForDisplay } from "@atscript/ui";
import { useLocation, useNavigate, useParams } from "react-router";

import { OrderActions } from "../components/order-actions";
import { OrderCrumbs } from "../components/order-crumbs";
import { OrderItemSheet } from "../components/order-item-sheet";
import { OrderStatus } from "../components/order-status";
import { EditRecordForm, RecordStatus } from "../components/record-form";
import * as roastery from "../generated/roastery.as";
import { useMediaQuery } from "../lib/media";
import { isRecordId, useRecord } from "../lib/record";
import { cellTypes } from "../lib/tables";
import { odata } from "../odata";
import { NotFoundScreen } from "./not-found-screen";

const orders = odata.client(roastery.Order);
const columns: (keyof roastery.OrderItem)[] = ["coffee_ID", "quantityKg", "unitPrice", "amount"];
const phoneColumns = columns.filter((column) => column !== "unitPrice"); // the item's sheet shows it

export function OrderScreen() {
  const { id, item } = useParams();
  if (!isRecordId(id) || (item && item !== "new" && !isRecordId(item))) return <NotFoundScreen />;
  return <OrderPage key={id} id={Number(id)} item={item} />;
}

function OrderPage({ id, item }: { id: number; item?: string }) {
  const { record: order, error, reload } = useRecord((signal) => orders.one(id, {}, { signal }));
  const { state } = useLocation();
  const navigate = useNavigate();
  const itemsOpen = !!order?.canConfirm; // the service takes no change to the items of a confirmed order
  const openItem = (next?: number | "new") =>
    navigate(next ? `/orders/${id}/${next}` : `/orders/${id}`, { replace: true, state });

  // The items of this order alone: https://odata.atscript.dev/guide/relations
  const table = useTable<roastery.OrderItem>({
    url: odata.urlOf(roastery.OrderItem),
    forceFilters: { order_ID: id },
    columnNames: useMediaQuery("(max-width: 719px)") ? phoneColumns : columns,
    onMainAction: (row) => itemsOpen && openItem(row.ID),
  });
  const itemCount = useTableState((items) => items.totalCount, table);

  return (
    <AsTableRoot table={table} types={cellTypes}>
      <title>{`Order ${id} · Roastery`}</title>
      <div className={item && itemsOpen ? "screen with-sheet" : "screen"}>
        <div className="page order">
          <OrderCrumbs>Order {id}</OrderCrumbs>
          {order ? (
            <>
              <header className="card layer-0 order-hd">
                <div className="order-top">
                  <h1>Order {id}</h1>
                  <OrderStatus order={order} />
                  <OrderActions order={order} onDone={reload} />
                </div>
                <p className="order-who">
                  {order.cafeName} · {order.city}, {order.countryName}
                </p>
                <OrderFigures order={order} itemCount={itemCount} />
              </header>
              <div className="order-cols">
                <section className="card layer-0">
                  <header className="items-hd">
                    <h2>Items</h2>
                    {itemsOpen && (
                      <button type="button" className="c8-chrome btn" onClick={() => openItem("new")}>
                        <span className="i-as-plus" /> Add item
                      </button>
                    )}
                  </header>
                  <AsTable<roastery.OrderItem> onRowClick={itemsOpen ? (row) => openItem(row.ID) : undefined} />
                </section>
                <section className="card layer-0 details">
                  <h2>Details</h2>
                  {order.canCancel ? (
                    // Orders are draft-enabled on the service, as in SAP® CAP. This one save goes out as the steps of a
                    // draft inside Atscript OData: https://odata.atscript.dev/guide/drafts
                    <EditRecordForm
                      type={roastery.Order}
                      item="order"
                      path={`/orders/${id}`}
                      record={order}
                      reload={reload}
                      save={(changes) => orders.update({ ID: id, ...changes })}
                    />
                  ) : (
                    <div className="closed">
                      <p>This order is {order.statusName?.toLowerCase()} and no longer changes.</p>
                      {order.note && <p>Note: {order.note}</p>}
                    </div>
                  )}
                </section>
              </div>
            </>
          ) : (
            <RecordStatus error={error} />
          )}
        </div>
        {order && item && itemsOpen && (
          <OrderItemSheet
            order={order}
            id={item}
            onClose={() => openItem()}
            onChange={async () => {
              table.query({ silent: true });
              await reload();
            }}
          />
        )}
      </div>
    </AsTableRoot>
  );
}

function OrderFigures({ order, itemCount }: { order: roastery.Order; itemCount: number }) {
  return (
    <dl className="figures">
      <div>
        <dt>Total</dt>
        <dd>{formatDecimalForDisplay({ value: order.total, currency: order.currency_code })}</dd>
      </div>
      <div>
        <dt>Items</dt>
        <dd>{itemCount}</dd>
      </div>
      <div>
        <dt>Ordered on</dt>
        <dd>{day(order.orderDate)}</dd>
      </div>
      <div>
        <dt>Deliver by</dt>
        <dd>{day(order.deliveryDate)}</dd>
      </div>
    </dl>
  );
}

/** "12 Dec". A date without a time is midnight UTC. */
function day(date?: string) {
  return date ? new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" }) : "—";
}
