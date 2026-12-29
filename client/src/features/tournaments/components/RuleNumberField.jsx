import { TextField } from '../../../components/ui/TextField.jsx';

export function RuleNumberField({
  label,
  value,
  required,
  min = 1,
  max,
  onChange,
}) {
  return (
    <div>
      <TextField
        id={`rule-${label.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`}
        label={label}
        type="number"
        min={min}
        max={max}
        value={value ?? ''}
        onChange={(event) =>
          onChange(
            event.target.value === '' ? null : Number(event.target.value),
          )
        }
      />
      {required && value == null && (
        <p className="text-sm text-amber-800">
          Required before publishing; no default has been decided.
        </p>
      )}
    </div>
  );
}
