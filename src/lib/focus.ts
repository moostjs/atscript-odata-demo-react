import { focusQuietly } from "@atscript/react-form";
import { useState } from "react";

const FIELDS = "input:enabled:read-write, select:enabled, textarea:enabled:read-write";
const LOADING = "[aria-busy=true]"; // a picker, whose input comes with its list

/** Puts the focus into the first field of a form or a dialog that takes input, else on `root` itself. */
export function focusFirstField(root: HTMLElement): void {
  const first = [...root.querySelectorAll<HTMLElement>(`${FIELDS}, ${LOADING}`)].find((field) =>
    field.checkVisibility(),
  );
  if (first?.matches(LOADING)) setTimeout(() => focusFirstField(root), 50);
  else focusQuietly(first ?? root); // quietly: a picker doesn't open its list
}

/** For a dialog's `onCloseAutoFocus`: gives the focus back to what had it when the dialog opened. */
export function useFocusReturn(open: boolean) {
  const [wasOpen, setWasOpen] = useState(open);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpener(focusedElement()); // now, while a menu it was chosen from is still on the page
  }
  return (event: Event) => {
    event.preventDefault();
    opener?.focus();
  };
}

/** For an entry of a menu, which is gone by the time the focus goes back, it is the menu's button. */
function focusedElement(): HTMLElement | null {
  const element = document.activeElement as HTMLElement | null;
  const button = element?.closest("[role=menu]")?.getAttribute("aria-labelledby");
  return button ? document.getElementById(button) : element;
}
