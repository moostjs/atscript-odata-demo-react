import { rememberFocus } from "@atscript/react-form";
import { useLayoutEffect, useRef } from "react";

/** For a dialog's `onCloseAutoFocus`: gives the focus back to what had it when the dialog opened. */
export function useFocusReturn(open: boolean) {
  const giveBack = useRef<() => void>(undefined);
  // Not in `onOpenAutoFocus`: the entry of a menu that opened the dialog has left the page by then
  useLayoutEffect(() => {
    if (open) giveBack.current = rememberFocus();
  }, [open]);
  return (event: Event) => {
    event.preventDefault();
    giveBack.current?.();
  };
}
