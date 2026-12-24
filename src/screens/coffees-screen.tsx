// The coffees: the list, and one of them, or a new one, in a side sheet.
import { defineCells, useTable, type AsRow } from "@atscript/react-table";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import { CoffeeBag, RoastDots } from "../components/coffee-art";
import { FormDialog } from "../components/form-dialog";
import { ListPage } from "../components/list-page";
import { EditRecordForm, NewRecordForm, RecordStatus } from "../components/record-form";
import { Sheet } from "../components/sheet";
import * as roastery from "../generated/roastery.as";
import { ops } from "../generated/roastery.model.gen";
import { isRecordId, useRecord } from "../lib/record";
import { useListAddress } from "../lib/tables";
import { actionToast, toast } from "../lib/toasts";
import { CoffeeRow } from "../model/coffee-row.as";
import { odata } from "../odata";
import { NotFoundScreen } from "./not-found-screen";

const coffees = odata.client(roastery.Coffee);

// The list is of CoffeeRow: a coffee with the Sold column that the page adds (src/model/coffee-row.as)
const columns: (keyof CoffeeRow)[] = [
  "ID",
  "origin_code",
  "process_code",
  "roastLevel",
  "score",
  "price",
  "stockKg",
  "soldKg",
];
const filters: (keyof CoffeeRow)[] = ["origin_code", "process_code", "active"];

export function CoffeesScreen() {
  const { id } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const [version, setVersion] = useState(0); // counts what may have changed the coffee in the sheet
  const [receiving, setReceiving] = useState<Partial<CoffeeRow>>(); // "Receive beans…" was chosen for it
  const [dialogOpen, setDialogOpen] = useState(false);

  const addressOf = (coffee: unknown) => ({ pathname: `/coffees/${coffee}`, search });
  const open = (row: AsRow) => navigate(addressOf(row.ID));
  const close = () => navigate({ pathname: "/coffees", search });

  const table = useTable({
    url: odata.urlOf(CoffeeRow),
    ...useListAddress(),
    defaultColumnNames: columns,
    defaultFilterFields: filters,
    // After the actions the service has on a coffee, one of ours: https://ui.atscript.dev/tables/actions
    rowActions: {
      extra: [{ name: "receiveBeans", label: "Receive beans…", onInvoke: receive }],
    },
    onMainAction: open,
    onAction(action, _ids, result) {
      actionToast(action, result);
      setVersion((count) => count + 1);
    },
  });
  const refresh = () => table.query({ silent: true });

  function receive(row: AsRow) {
    setReceiving(row as Partial<CoffeeRow>); // a table hands out its rows untyped
    setDialogOpen(true);
  }

  const cells = defineCells<typeof CoffeeRow>({
    // The coffee's name is a link: Tab and Enter open it, a middle click in a new tab
    ID: ({ row }) => (
      <Link className="named" to={addressOf(row.ID)} onClick={(event) => event.stopPropagation()}>
        <CoffeeBag coffee={row} />
        {row.name}
      </Link>
    ),
    roastLevel: ({ value }) => <RoastDots level={value} />,
  });

  if (id && id !== "new" && !isRecordId(id)) return <NotFoundScreen />;
  return (
    <>
      <ListPage
        table={table}
        title="Coffees"
        lead="Green-coffee lots on sale to cafés, by the kilo."
        item="coffee"
        cells={cells}
        onOpen={open}
        onNew={() => navigate(addressOf("new"))}
      >
        {id && (
          <Sheet title={id === "new" ? "New coffee" : "Edit coffee"} onClose={close}>
            {id === "new" ? (
              <NewRecordForm
                type={roastery.Coffee}
                item="coffee"
                path="/coffees/new"
                onCancel={close}
                create={async (coffee) => {
                  const { insertedId } = await coffees.insert(coffee);
                  toast("good", `Coffee ${insertedId} is created`);
                  refresh();
                  navigate(addressOf(insertedId), { replace: true });
                }}
              />
            ) : (
              <EditCoffee key={id} id={Number(id)} version={version} onChange={refresh} onClose={close} />
            )}
          </Sheet>
        )}
      </ListPage>
      <FormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={`Receive beans · ${receiving?.name}`}
        submitText="Receive"
        type={roastery.receiveBeansParams}
        preset={{ coffee: receiving?.ID }}
        submit={async (params) => {
          // An action of the service, typed by its handle: https://odata.atscript.dev/guide/operations#calling-an-operation
          const { message } = await odata.call(ops.receiveBeans, { params });
          toast("good", "Receive beans", message);
          refresh();
          setVersion((count) => count + 1);
        }}
      />
    </>
  );
}

interface EditCoffeeProps {
  id: number;
  version: number;
  onChange: () => void;
  onClose: () => void;
}

function EditCoffee({ id, version, onChange, onClose }: EditCoffeeProps) {
  const { record: coffee, error, reload } = useRecord((signal) => coffees.one(id, {}, { signal }), version);
  if (!coffee) return <RecordStatus error={error} />;
  return (
    <>
      <h3 className="sheet-title">
        <CoffeeBag coffee={coffee} />
        {coffee.name}
      </h3>
      <EditRecordForm
        type={roastery.Coffee}
        item="coffee"
        path={`/coffees/${id}`}
        record={coffee}
        reload={reload}
        autoFocus
        save={async (changes) => {
          await coffees.update({ ID: id, ...changes });
          onChange();
        }}
        remove={async () => {
          await coffees.remove(id);
          toast("good", `${coffee.name} is deleted`);
          onChange();
          onClose();
        }}
      />
    </>
  );
}
