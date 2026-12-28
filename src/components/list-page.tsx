// The page of a list: its title, the toolbar and the table, and a side sheet next to them (`children`). The table reads
// the entity set's columns, filters, value helps and actions from the service's $metadata.
// https://odata.atscript.dev/guide/operations-browser#actions-in-atscript-ui
import {
  AsTableRoot,
  AsWindowTable,
  useTableState,
  type AsCells,
  type AsRow,
  type AsTableHandle,
} from "@atscript/react-table";
import type { ReactNode } from "react";

import { cellTypes } from "../lib/tables";
import { TableToolbar } from "./table-toolbar";

interface ListPageProps {
  table: AsTableHandle;
  title: string;
  lead: string;
  /** One record, in a word: "coffee". */
  item: string;
  cells: AsCells;
  onOpen: (row: AsRow) => void;
  onNew: () => void;
  children?: ReactNode;
}

export function ListPage({ table, title, lead, item, cells, onOpen, onNew, children }: ListPageProps) {
  // no number where the rows could not be read: 0 would say that there are none
  const total = useTableState((state) => (state.queryError ? undefined : state.totalCount), table);
  return (
    <AsTableRoot table={table} types={cellTypes}>
      <title>{`${title} · Roastery`}</title>
      <div className={children ? "screen with-sheet" : "screen"}>
        <div className="page">
          <header className="page-hd">
            <h1>
              {title} <span className="count">{total}</span>
            </h1>
            <p>{lead}</p>
          </header>
          <section className="card layer-0">
            <TableToolbar title={title} item={item} onNew={onNew} />
            <AsWindowTable
              className="list-table"
              cells={cells}
              rowHeight={48}
              select="multi"
              selectOn="control"
              rowActionsColumn="last"
              onRowClick={onOpen}
            />
          </section>
        </div>
        {children}
      </div>
    </AsTableRoot>
  );
}
