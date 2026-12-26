// What every form of the app shares: its components, and how it is sent. https://ui.atscript.dev/forms/
import type { TAtscriptAnnotatedType, TAtscriptDataType } from "@atscript/typescript/utils";
import { ClientError } from "@atscript/db-client";
import { createAsFormDef, createDefaultTypes, useAsForm, type AsFormHandle } from "@atscript/react-form";
import { FORM_ERROR_KEY, validatorErrorsToMap } from "@atscript/ui";
import { useCallback, useState } from "react";

import { CupScore } from "../components/fields/cup-score";
import { QuantityStepper } from "../components/fields/quantity-stepper";
import { RoastScale } from "../components/fields/roast-scale";
import { errorText } from "./toasts";

/** Atscript UI's component for each type of field. */
export const fieldTypes = createDefaultTypes();

/** Our own field components, by the names `@ui.form.component` gives fields in src/model/roastery.ui.as.
 *  https://ui.atscript.dev/forms/customization */
export const fieldComponents = { "roast-scale": RoastScale, "cup-score": CupScore, quantity: QuantityStepper };

/** Sends a form: `busy` until `send()` has settled, `errors` by field, the form's own above the fields.
 *  https://odata.atscript.dev/guide/errors#messages-by-field */
export function useSend() {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>();

  const clearErrors = useCallback(() => setErrors(undefined), []);

  async function send(request: () => Promise<unknown>): Promise<void> {
    setErrors(undefined);
    setBusy(true);
    try {
      await request();
    } catch (error) {
      const byField = error instanceof ClientError ? validatorErrorsToMap(error.errors) : {};
      setErrors(Object.keys(byField).length ? byField : { [FORM_ERROR_KEY]: errorText(error) });
    } finally {
      setBusy(false);
    }
  }
  return { busy, errors, send, clearErrors };
}

/** A form for a new value of `type`: its defaults, and `preset` for the fields the page knows already. */
export function useNewForm<T extends TAtscriptAnnotatedType>(
  type: T,
  preset: Partial<TAtscriptDataType<T>> | undefined,
  submit: (value: TAtscriptDataType<T>) => Promise<unknown>,
): AsFormHandle<TAtscriptDataType<T>> {
  const [{ def, formData }] = useState(() => {
    const made = createAsFormDef(type);
    Object.assign(made.formData.value as object, preset); // an object for every interface `T`
    return made;
  });
  const { busy, errors, send } = useSend();
  return useAsForm({
    def,
    formData,
    errors,
    loading: busy,
    trackChanges: true,
    onSubmit: (value) => send(() => submit(value)),
  });
}
