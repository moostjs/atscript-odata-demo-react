// The parameters of an action, asked for in a dialog. It stays open until the action has run, and shows the service's
// messages at the fields they are about.
import type { TAtscriptAnnotatedType, TAtscriptDataType } from "@atscript/typescript/utils";
import { AsForm, useAsFormState } from "@atscript/react-form";
import { useId } from "react";

import { fieldTypes, useNewForm } from "../lib/forms";
import { Dialog } from "./dialog";

interface FormDialogProps<T extends TAtscriptAnnotatedType> {
  open: boolean;
  onClose: () => void;
  title: string;
  submitText: string;
  /** The operation's generated `…Params` type. */
  type: T;
  /** Parameters the page knows already. */
  preset?: Partial<TAtscriptDataType<T>>;
  submit: (params: TAtscriptDataType<T>) => Promise<unknown>;
}

export function FormDialog<T extends TAtscriptAnnotatedType>({ open, onClose, title, ...form }: FormDialogProps<T>) {
  return (
    <Dialog open={open} onClose={onClose} title={title} description={title}>
      <DialogForm onClose={onClose} {...form} />
    </Dialog>
  );
}

function DialogForm<T extends TAtscriptAnnotatedType>({
  type,
  preset,
  submit,
  submitText,
  onClose,
}: Omit<FormDialogProps<T>, "open" | "title">) {
  const form = useNewForm(type, preset, async (params) => {
    await submit(params);
    onClose();
  });
  const busy = useAsFormState((state) => state.loading, form);
  const id = useId();
  return (
    <>
      <div className="as-action-form-body">
        <AsForm id={id} form={form} types={fieldTypes} hideRootTitle hideSubmit />
      </div>
      <footer className="as-action-form-footer">
        <button type="button" className="as-action-form-cancel" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" form={id} className="as-action-form-submit" aria-disabled={busy}>
          {submitText}
        </button>
      </footer>
    </>
  );
}
