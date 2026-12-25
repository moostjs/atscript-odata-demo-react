// A cup score with its SCA grade beside it, which follows what is typed. On Coffee's score by
// `@ui.form.component 'cup-score'`. The hook writes the text a decimal is, digit by digit: right for money too.
// https://ui.atscript.dev/forms/custom-components-react
import { AsFieldShell, useAsDecimalInput, type AsComponentProps } from "@atscript/react-form";

const GRADES = [
  { from: 90, name: "Outstanding", id: "outstanding" },
  { from: 85, name: "Excellent", id: "excellent" },
  { from: 80, name: "Very good", id: "good" },
  { from: 0, name: "Below specialty", id: "below" },
];

export function CupScore(props: AsComponentProps<string | null>) {
  const { value, inputId, disabled, readonly, required, error, ariaDescribedBy } = props;
  const { inputProps } = useAsDecimalInput(props);
  const grade = value ? GRADES.find(({ from }) => Number(value) >= from) : undefined;
  const gradeId = `${inputId}-grade`;
  return (
    <AsFieldShell {...props}>
      <div className="cup-score">
        <input
          {...inputProps}
          id={inputId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          disabled={disabled}
          readOnly={readonly}
          aria-required={required || undefined}
          aria-invalid={!!error || undefined}
          aria-describedby={[ariaDescribedBy, grade && gradeId].filter(Boolean).join(" ") || undefined}
        />
        {grade && (
          <span id={gradeId} className="grade" data-grade={grade.id}>
            {grade.name}
          </span>
        )}
      </div>
    </AsFieldShell>
  );
}
