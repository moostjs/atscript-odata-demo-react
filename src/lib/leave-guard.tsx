// Unsaved edits: whatever takes the form away (Close, another row, a link, Back) asks first, and so does a reload.
import type { AsFormHandle } from "@atscript/react-form";
import { useEffect } from "react";
import { useBeforeUnload, useBlocker } from "react-router";

import { ConfirmDialog } from "../components/confirm-dialog";

/** The forms on the page, each with its path. React Router has one blocker for a page, so they share it. */
const forms = new Map<Pick<AsFormHandle, "getState">, string>();

/** `path` is where the form is in the address: it stays on the page below that. */
export function useLeaveGuard(form: Pick<AsFormHandle, "getState">, path: string): void {
  useEffect(() => {
    forms.set(form, path);
    return () => void forms.delete(form);
  }, [form, path]);
}

/** Whether going to `next` would lose edits. While a form is saved it may navigate itself. */
function losesEdits(next = "") {
  return [...forms].some(([form, path]) => {
    const { isDirty, loading } = form.getState();
    return isDirty && !loading && !`${next}/`.startsWith(`${path}/`);
  });
}

/** Asks for all forms: once, in the shell. */
export function LeaveGuard() {
  const blocker = useBlocker(({ nextLocation }) => losesEdits(nextLocation.pathname));
  useBeforeUnload((event) => {
    if (losesEdits()) event.preventDefault(); // the browser asks, in its own words
  });
  return (
    <ConfirmDialog
      open={blocker.state === "blocked"}
      question="Leave without saving your changes?"
      confirmText="Leave"
      cancelText="Stay"
      onConfirm={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    />
  );
}
