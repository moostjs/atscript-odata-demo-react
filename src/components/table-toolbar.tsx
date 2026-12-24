// Search, filters, the service's actions and the column settings of the table around it. On a phone the filters fold
// away behind a button (app.css). https://ui.atscript.dev/tables/customization
import { AsFilters, AsTableActions, useTableContext, useTableSearch, useTableState } from "@atscript/react-table";
import { useState } from "react";

interface TableToolbarProps {
  title: string;
  item: string;
  onNew: () => void;
}

export function TableToolbar({ title, item, onNew }: TableToolbarProps) {
  const table = useTableContext();
  const { inputProps } = useTableSearch();
  const selected = useTableState((state) => state.selectedCount);
  const activeFilters = useTableState(
    (state) =>
      Object.values(state.filters).filter((conditions) => conditions?.length).length + state.residualFilters.length,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  return (
    <div className={filtersOpen ? "toolbar filters-open" : "toolbar"}>
      <label className="search">
        <span className="i-as-search" aria-hidden="true" />
        <input {...inputProps} type="search" placeholder={`Search ${title.toLowerCase()}`} />
      </label>
      <button
        type="button"
        className="filters-toggle c8-chrome btn"
        aria-expanded={filtersOpen}
        onClick={() => setFiltersOpen(!filtersOpen)}
      >
        <span className="i-as-filter" /> Filters{activeFilters > 0 && ` · ${activeFilters}`}
      </button>
      <AsFilters />
      <button type="button" className="more-filters" onClick={() => table.showConfigDialog("filters")}>
        + More filters
      </button>
      {selected > 0 && (
        <span className="selcount">
          <button type="button" aria-label="Clear the selection" onClick={() => table.clearSelection()}>
            <span className="i-as-close" />
          </button>
          {selected} selected
        </span>
      )}
      <AsTableActions />
      <span className="push">
        <button
          type="button"
          className="c8-flat btn"
          aria-label="Columns"
          onClick={() => table.showConfigDialog("columns")}
        >
          <span className="i-as-columns" /> <span>Columns</span>
        </button>
        <button type="button" className="c8-chrome btn" aria-label={`New ${item}`} onClick={onNew}>
          <span className="i-as-plus" /> <span>New {item}</span>
        </button>
      </span>
    </div>
  );
}
