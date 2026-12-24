import { useNavigate } from "react-router";

import { NewRecordForm } from "../components/record-form";
import { OrderCrumbs, useOrdersList } from "../components/order-crumbs";
import * as roastery from "../generated/roastery.as";
import { toast } from "../lib/toasts";
import { odata } from "../odata";

const orders = odata.client(roastery.Order);

export function NewOrderScreen() {
  const navigate = useNavigate();
  const list = useOrdersList();
  return (
    <div className="page order">
      <title>New order · Roastery</title>
      <OrderCrumbs>New order</OrderCrumbs>
      <section className="card layer-0 details">
        <h1>New order</h1>
        <NewRecordForm
          type={roastery.Order}
          item="order"
          path="/orders/new"
          onCancel={() => navigate(list)}
          create={async (order) => {
            const { insertedId } = await orders.insert(order);
            toast("good", `Order ${insertedId} is created`);
            navigate(`/orders/${insertedId}`, { replace: true });
          }}
        />
      </section>
    </div>
  );
}
