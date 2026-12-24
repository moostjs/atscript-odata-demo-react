import type { Order } from "../generated/roastery.as";

/** An order's status as a pill: its name, coloured by its code. */
export function OrderStatus({ order }: { order: Pick<Order, "status_code" | "statusName"> }) {
  return (
    <span className="pill" data-status={order.status_code}>
      {order.statusName}
    </span>
  );
}
