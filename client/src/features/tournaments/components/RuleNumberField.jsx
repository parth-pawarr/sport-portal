import { TextField } from '../../../components/ui/TextField.jsx';

export function RuleNumberField({ label, value, required, min = 1, onChange }) {
  return (
    <div>
      <TextField
        id={`rule-${label.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-')}`}
        label={label}
        type="number"
        min={min}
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
