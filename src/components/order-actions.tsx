// The actions on one order, as buttons. The order says which of them the service takes now (canConfirm, canShip and
// canCancel, as its $metadata declares), and each is called by its typed handle.
// https://odata.atscript.dev/guide/operations-browser#availability
import { useState } from "react";

import { OrderCancelParams, type Order } from "../generated/roastery.as";
import { ops } from "../generated/roastery.model.gen";
import { errorText, toast } from "../lib/toasts";
import { odata } from "../odata";
import { FormDialog } from "./form-dialog";

interface OrderActionsProps {
  order: Order;
  /** An action has run or was refused: the order may be another one now. */
  onDone: () => Promise<void>;
}

export function OrderActions({ order, onDone }: OrderActionsProps) {
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  async function run(label: string, action: typeof ops.Orders.confirm | typeof ops.Orders.ship) {
    setBusy(true);
    try {
      const { message } = await odata.call(action, { row: order });
      toast("good", label, message);
    } catch (error) {
      toast("bad", `${label} failed`, errorText(error));
    }
    await onDone();
    setBusy(false);
  }

  return (
    <div className="actionbar">
      {order.canConfirm && (
        <button
          type="button"
          className="scope-primary c8-filled btn"
          disabled={busy}
          onClick={() => run("Confirm", ops.Orders.confirm)}
        >
          Confirm
        </button>
      )}
      {order.canShip && (
        <button
          type="button"
          className="scope-primary c8-filled btn"
          disabled={busy}
          onClick={() => run("Ship", ops.Orders.ship)}
        >
          Ship
        </button>
      )}
      {order.canCancel && (
        <button type="button" className="c8-chrome btn" disabled={busy} onClick={() => setCancelling(true)}>
          Cancel order…
        </button>
      )}
      <FormDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        title={`Cancel order ${order.ID}`}
        submitText="Cancel order"
        type={OrderCancelParams}
        submit={async (params) => {
          const { message } = await odata.call(ops.Orders.cancel, { row: order, params });
          toast("good", "Cancel order", message);
          await onDone();
        }}
      />
    </div>
  );
}
