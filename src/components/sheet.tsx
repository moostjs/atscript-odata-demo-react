// A record at the side of a list; on a narrow screen, over it.
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

interface SheetProps {
  /** What it is for: "Edit coffee". */
  title: string;
  /** What it shows: another record takes the focus anew. */
  record: string;
  onClose: () => void;
  children: ReactNode;
}

export function Sheet({ title, record, onClose, children }: SheetProps) {
  const root = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement>(null); // what had the focus on the page beside the sheet

  useLayoutEffect(() => root.current?.focus(), [record]); // then the form in it, once it is there, puts it into its first field
  useEffect(
    () => () => {
      if (document.activeElement === document.body) opener.current?.focus();
    },
    [],
  );
  return (
    <aside
      ref={root}
      className="sheet"
      aria-label={title}
      tabIndex={-1}
      onFocus={({ relatedTarget }) => {
        if (relatedTarget?.closest("main") && !root.current?.contains(relatedTarget))
          opener.current = relatedTarget as HTMLElement;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) onClose(); // an open picker or dialog closes first
      }}
    >
      <header className="sheet-hd">
        <h2>{title}</h2>
        <button type="button" className="c8-flat btn btn-square" aria-label="Close" onClick={onClose}>
          <span className="i-as-close" />
        </button>
      </header>
      {children}
    </aside>
  );
}
