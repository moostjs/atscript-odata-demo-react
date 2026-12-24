// Atscript UI's own decimal input with the SCA grade of the score beside it, which follows what is typed. On Coffee's
// score by `@ui.form.component 'cup-score'`. AsDecimal keeps the value the text it is, as an amount of money needs.
// https://ui.atscript.dev/forms/custom-components-react
import { AsDecimal, type AsComponentProps } from "@atscript/react-form";

const GRADES = [
  { from: 90, name: "Outstanding", id: "outstanding" },
  { from: 85, name: "Excellent", id: "excellent" },
  { from: 80, name: "Very good", id: "good" },
  { from: 0, name: "Below specialty", id: "below" },
];

export function CupScore(props: AsComponentProps<string | number | null>) {
  const { value, inputId, ariaDescribedBy = "" } = props;
  const grade = value ? GRADES.find(({ from }) => Number(value) >= from) : undefined;
  const gradeId = `${inputId}-grade`;
  return (
    <>
      <AsDecimal
        {...props}
        suffix={grade?.name}
        data-grade={grade?.id}
        ariaDescribedBy={`${ariaDescribedBy} ${gradeId}`.trim()}
      />
      {/* The input is described by the grade: a suffix is for the eyes alone */}
      <span id={gradeId} className="as-sr-only">
        {grade?.name}
      </span>
    </>
  );
}
