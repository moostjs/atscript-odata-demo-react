// The roast level, 1 to 5, as five segments from light to dark, and the chosen roast's name. On Coffee's roastLevel by
// `@ui.form.component 'roast-scale'`. A radio group: Tab reaches the chosen roast, the arrow keys move it.
// https://ui.atscript.dev/forms/custom-components-react#a-control-of-several-elements
import { AsFieldShell, useAsGroupUse, type AsComponentProps } from "@atscript/react-form";
import type { KeyboardEvent } from "react";

const ROASTS = ["Light", "Medium-light", "Medium", "Medium-dark", "Dark"];
const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

export function RoastScale(props: AsComponentProps<number | null>) {
  const { onChange, onBlur, inputId, label, disabled, readonly, required, error, ariaDescribedBy } = props;
  const level = props.value ?? 0;
  const { groupProps } = useAsGroupUse(onBlur); // the field is left once the focus is out of all five

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const step = STEPS[event.key];
    if (!step || disabled || readonly) return;
    event.preventDefault();
    const next = Math.min(ROASTS.length, Math.max(1, (level || 1) + step));
    onChange(next);
    event.currentTarget.querySelectorAll("button")[next - 1]?.focus();
  }

  return (
    <AsFieldShell {...props}>
      <div
        {...groupProps}
        className="roast-scale"
        role="radiogroup"
        aria-label={label}
        aria-describedby={ariaDescribedBy}
        aria-required={required || undefined}
        aria-invalid={!!error || undefined}
        onKeyDown={onKeyDown}
      >
        <span className="roast-steps">
          {ROASTS.map((name, index) => {
            const roast = index + 1;
            const tabStop = roast === (level || 1);
            return (
              <button
                key={name}
                id={tabStop ? inputId : undefined}
                type="button"
                role="radio"
                className={roast <= level ? "on" : undefined}
                aria-checked={roast === level}
                aria-label={name}
                title={name}
                tabIndex={tabStop ? 0 : -1}
                disabled={disabled || readonly}
                onClick={() => onChange(roast)}
              />
            );
          })}
        </span>
        <span className="roast-name" aria-hidden="true">
          {level > 0 && `${level} · ${ROASTS[level - 1]}`}
        </span>
      </div>
    </AsFieldShell>
  );
}
