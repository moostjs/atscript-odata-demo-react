// What every table of the app shares: its cells, and its place in the address. https://ui.atscript.dev/tables/
import { createDefaultCellTypes, useTableUrlQuery } from "@atscript/react-table";
import { useLocation, useNavigate } from "react-router";

/** Atscript UI's component for each type of cell. */
export const cellTypes = createDefaultCellTypes();

/** Keeps a table's search, filters and sorters in the address: a link, a reload and Back show the same list.
 *  https://ui.atscript.dev/tables/url-state */
export function useListAddress() {
  const { search } = useLocation();
  const navigate = useNavigate();
  return useTableUrlQuery({ search, replace: (next) => navigate({ search: next }, { replace: true }) });
}
