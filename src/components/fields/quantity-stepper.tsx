// An order item's kg: − and + go to the previous or next 5 kg, never below the service's 1 kg, and the number can be
// typed too. Under it the line's total, at the price in the field beside it. On OrderItem's quantityKg by
// `@ui.form.component 'quantity'`. https://ui.atscript.dev/forms/custom-components-react#other-values-of-the-form
import { AsFieldShell, selectOnFocus, useAsSibling, useAsTextInput, type AsComponentProps } from "@atscript/react-form";
import { formatDecimalForDisplay } from "@atscript/ui";
import type { KeyboardEvent } from "react";

const STEP = 5;
const MIN = 1;

export function QuantityStepper(props: AsComponentProps<number | null>) {
  const { value, onChange, onBlur, emptiedValue, inputId, disabled, readonly, required, error, ariaDescribedBy } =
    props;
  const kg = value || undefined; // a new item starts at 0: nothing chosen yet
  const { inputProps } = useAsTextInput(kg, (text) => {
    const digits = text.replace(/\D/g, "");
    onChange(digits ? Number(digits) : (emptiedValue as null | undefined)); // `unknown` in the props
  });
  const lineId = `${inputId}-line`;
  const line = useLineTotal(kg);

  const less = () => onChange(Math.max(MIN, Math.ceil((kg ?? 0) / STEP) * STEP - STEP));
  const more = () => onChange(Math.floor((kg ?? 0) / STEP) * STEP + STEP);

  function onKeyDown(event: KeyboardEvent) {
    if (readonly || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    if (event.key === "ArrowUp") more();
    else less();
  }

  return (
    <AsFieldShell
      {...props}
      afterInput={
        line && (
          <p id={lineId} className="line-total">
            {line}
          </p>
        )
      }
    >
      <div className="stepper">
        {!readonly && (
          <button
            type="button"
            className="layer-0 c8-flat btn btn-square"
            aria-label="5 kg less"
            disabled={disabled}
            onClick={less}
          >
            <span aria-hidden="true">−</span>
          </button>
        )}
        <input
          {...inputProps}
          id={inputId}
          type="text"
          inputMode="numeric"
          role="spinbutton"
          autoComplete="off"
          disabled={disabled}
          readOnly={readonly}
          aria-valuenow={kg}
          aria-valuemin={MIN}
          aria-required={required || undefined}
          aria-invalid={!!error || undefined}
          aria-describedby={[ariaDescribedBy, line && lineId].filter(Boolean).join(" ") || undefined}
          autoFocus={kg !== undefined} // an item that has its coffee opens in its quantity
          onFocus={selectOnFocus}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        />
        {!readonly && (
          <button
            type="button"
            className="layer-0 c8-flat btn btn-square"
            aria-label="5 kg more"
            disabled={disabled}
            onClick={more}
          >
            <span aria-hidden="true">+</span>
          </button>
        )}
      </div>
    </AsFieldShell>
  );
}

/** "30 kg × €14.80 = €444.00", or the kg alone while there is no price. */
function useLineTotal(kg?: number): string {
  const [price] = useAsSibling<string | null>("unitPrice");
  const [currency] = useAsSibling<string | null>("currency_code");
  const money = (value: string) => formatDecimalForDisplay({ value, currency: currency ?? undefined });
  if (kg === undefined) return "";
  return price ? `${kg} kg × ${money(price)} = ${money((kg * Number(price)).toFixed(2))}` : `${kg} kg`;
}
