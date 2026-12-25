// A dialog on Radix, in the looks of Atscript UI's own (its `as-action-form-*` classes).
import { focusFirstField } from "@atscript/react-form";
import { Dialog as Radix } from "radix-ui";
import type { ReactNode } from "react";

import { useFocusReturn } from "../lib/focus";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  className?: string;
  /** The body and the footer, which are on the page only while the dialog is. */
  children: ReactNode;
}

export function Dialog({ open, onClose, title, description, className = "", children }: DialogProps) {
  const returnFocus = useFocusReturn(open);
  return (
    <Radix.Root open={open} onOpenChange={onClose}>
      <Radix.Portal>
        <Radix.Overlay className="as-action-form-overlay" />
        <Radix.Content
          className={`as-action-form-content ${className}`}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const dialog = event.currentTarget as HTMLElement;
            dialog.focus(); // it keeps the focus while there is no field yet
            focusFirstField(dialog);
          }}
          onCloseAutoFocus={returnFocus}
        >
          <header className="as-action-form-header">
            <Radix.Title className="as-action-form-title">{title}</Radix.Title>
            <Radix.Close className="as-action-form-close" aria-label="Close">
              <span className="i-as-close" aria-hidden="true" />
            </Radix.Close>
          </header>
          <Radix.Description className="as-sr-only">{description}</Radix.Description>
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
