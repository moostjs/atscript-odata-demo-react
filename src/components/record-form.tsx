// The form of a record: a new one, or one that is edited. Leaving it with unsaved edits asks first (lib/leave-guard.tsx).
import type { TAtscriptAnnotatedType, TAtscriptDataType } from "@atscript/typescript/utils";
import { VersionMismatchError, type PatchOf } from "@atscript/db-client";
import { AsForm, focusFirstField, useAsForm, useAsFormDef, useAsFormState } from "@atscript/react-form";
import { useEffect, useId, useLayoutEffect, useState } from "react";

import { fieldComponents, fieldTypes, useNewForm, useSend } from "../lib/forms";
import { useLeaveGuard } from "../lib/leave-guard";
import { toast } from "../lib/toasts";
import { ConfirmDialog } from "./confirm-dialog";

interface RecordFormProps<T extends TAtscriptAnnotatedType> {
  /** The generated type of the record. */
  type: T;
  /** One record, in a word: "coffee". */
  item: string;
  /** Where the form is in the address. */
  path: string;
}

interface NewRecordFormProps<T extends TAtscriptAnnotatedType> extends RecordFormProps<T> {
  /** Values of fields the user is not asked for. */
  preset?: Partial<TAtscriptDataType<T>>;
  create: (record: TAtscriptDataType<T>) => Promise<unknown>;
  onCancel: () => void;
}

export function NewRecordForm<T extends TAtscriptAnnotatedType>({
  type,
  item,
  path,
  preset,
  create,
  onCancel,
}: NewRecordFormProps<T>) {
  const form = useNewForm(type, preset, create);
  const id = useFocusFirstField();
  useLeaveGuard(form, path);
  return (
    <AsForm
      id={id}
      form={form}
      types={fieldTypes}
      components={fieldComponents}
      className="record-form"
      hideRootTitle
      renderSubmit={() => (
        <footer className="record-ft">
          <span className="spacer" />
          <button type="button" className="c8-flat btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="scope-primary c8-filled btn">
            Create {item}
          </button>
        </footer>
      )}
    />
  );
}

interface EditRecordFormProps<T extends TAtscriptAnnotatedType> extends RecordFormProps<T> {
  /** The record as read last. A newer version goes under the user's edits. */
  record: TAtscriptDataType<T>;
  /** Sends the changed fields, with the version of the record they were made on. */
  save: (changes: PatchOf<T>) => Promise<unknown>;
  /** Reads the record again. */
  reload: () => Promise<void>;
  remove?: () => Promise<unknown>;
  /** Puts the focus into the first field. */
  autoFocus?: boolean;
}

export function EditRecordForm<T extends TAtscriptAnnotatedType>(props: EditRecordFormProps<T>) {
  const { type, item, path, record, save, reload, remove, autoFocus = false } = props;
  const [data] = useState(record);
  const { def, formData } = useAsFormDef(type, { data, mode: "edit" });
  const { busy, errors, send, clearErrors } = useSend();
  const [notice, setNotice] = useState("");
  const [asksToDelete, setAsksToDelete] = useState(false);
  const form = useAsForm({ def, formData, errors, loading: busy, trackChanges: true, onSubmit: () => send(submit) });
  const isDirty = useAsFormState((state) => state.isDirty, form);
  const id = useFocusFirstField(autoFocus);
  useLeaveGuard(form, path);

  // https://ui.atscript.dev/forms/change-tracking#a-row-from-a-query-library
  useLayoutEffect(() => {
    form.rebaseOnto(record);
    clearErrors(); // they were about the values before
  }, [form, record, clearErrors]);

  // The service's message can stand at a field the user has not changed, where revert() leaves it
  function discard() {
    clearErrors();
    form.revert();
  }

  async function submit() {
    setNotice("");
    try {
      await save(form.getPatch<PatchOf<T>>());
    } catch (error) {
      if (!(error instanceof VersionMismatchError)) throw error;
      // Someone else has changed the record since it was read: https://odata.atscript.dev/guide/version-tokens
      await reload();
      setNotice(
        "Changed by someone else since you opened it. Your edits are kept on top of the new version; save again.",
      );
      return;
    }
    form.rebase();
    await reload(); // its new version, for the next save
    toast("good", `The ${item} is saved`);
  }

  return (
    <>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <AsForm
        id={id}
        form={form}
        types={fieldTypes}
        components={fieldComponents}
        className="record-form edit"
        hideRootTitle
        renderSubmit={() => (
          <footer className="record-ft">
            {remove && (
              <button type="button" className="scope-error c8-outlined btn" onClick={() => setAsksToDelete(true)}>
                Delete
              </button>
            )}
            <span className="spacer" />
            <button type="button" className="c8-flat btn" disabled={!isDirty} onClick={discard}>
              Discard
            </button>
            <button type="submit" className="scope-primary c8-filled btn" disabled={!isDirty}>
              Save
            </button>
          </footer>
        )}
      />
      {remove && (
        <ConfirmDialog
          open={asksToDelete}
          question={`Delete this ${item}?`}
          confirmText="Delete"
          onCancel={() => setAsksToDelete(false)}
          onConfirm={() => {
            setAsksToDelete(false);
            send(remove);
          }}
        />
      )}
    </>
  );
}

/** In place of the form until its record is read, or when it cannot be. */
export function RecordStatus({ error }: { error?: string }) {
  if (!error) return <p className="loading">Loading…</p>;
  return (
    <p className="notice" role="alert">
      {error}
    </p>
  );
}

/** The id for a form that takes the focus when it appears. */
function useFocusFirstField(enabled = true) {
  const id = useId();
  useEffect(() => {
    if (enabled) focusFirstField(document.getElementById(id));
  }, [id, enabled]);
  return id;
}
