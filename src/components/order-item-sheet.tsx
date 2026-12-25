// An item of a new order in a side sheet: another one, or one to edit.
import * as roastery from "../generated/roastery.as";
import { useRecord } from "../lib/record";
import { toast } from "../lib/toasts";
import { odata } from "../odata";
import { EditRecordForm, NewRecordForm, RecordStatus } from "./record-form";
import { Sheet } from "./sheet";

const items = odata.client(roastery.OrderItem);

interface OrderItemSheetProps {
  order: roastery.Order;
  /** Its ID, or "new". */
  id: string;
  /** The order has another total now, and a new version. */
  onChange: () => Promise<void>;
  onClose: () => void;
}

export function OrderItemSheet({ order, id, onChange, onClose }: OrderItemSheetProps) {
  return (
    <Sheet title={id === "new" ? "New item" : "Edit item"} record={id} onClose={onClose}>
      {id === "new" ? (
        <NewRecordForm
          type={roastery.OrderItem}
          item="item"
          path={`/orders/${order.ID}/new`}
          preset={{ order_ID: order.ID, currency_code: order.currency_code }}
          onCancel={onClose}
          create={async (item) => {
            await items.insert(item);
            toast("good", "The item is added");
            await onChange();
            onClose();
          }}
        />
      ) : (
        <EditItem key={id} orderId={order.ID!} id={Number(id)} onChange={onChange} onClose={onClose} />
      )}
    </Sheet>
  );
}

interface EditItemProps {
  orderId: number;
  id: number;
  onChange: () => Promise<void>;
  onClose: () => void;
}

function EditItem({ orderId, id, onChange, onClose }: EditItemProps) {
  // Within its order: the address may name an item of another one
  const { record: item, error, reload } = useRecord(async (signal) => {
    const [found] = await items.query(
      { filter: { ID: id, order_ID: orderId }, controls: { $limit: 1 } },
      { signal },
    );
    return found ?? null;
  });
  if (!item) return <RecordStatus error={error} />;
  return (
    <>
      <h3 className="sheet-title">{item.coffeeName}</h3>
      <EditRecordForm
        type={roastery.OrderItem}
        item="item"
        path={`/orders/${orderId}/${id}`}
        record={item}
        reload={reload}
        autoFocus
        save={async (changes) => {
          await items.update({ ID: id, ...changes });
          await onChange();
        }}
        remove={async () => {
          await items.remove(id);
          toast("good", `${item.coffeeName} is deleted`);
          await onChange();
          onClose();
        }}
      />
    </>
  );
}
