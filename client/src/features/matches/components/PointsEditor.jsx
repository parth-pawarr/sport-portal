import { Button } from '../../../components/ui/Button.jsx';

export function PointsEditor({ value, onChange, match, disabled }) {
  const labels = [
    match?.home_team?.name ?? 'Home',
    match?.away_team?.name ?? 'Away',
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {['home_points', 'away_points'].map((key, index) => (
        <section key={key} className="rounded-lg border border-line p-4">
          <h3 className="font-semibold text-ink">{labels[index]}</h3>
          <div className="mt-3 flex items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              aria-label={`Decrease ${key}`}
              disabled={disabled || value[key] === 0}
              onClick={() => onChange({ ...value, [key]: value[key] - 1 })}
            >
              −
            </Button>
            <output
              aria-label={`${key} value`}
              className="min-w-10 text-center text-3xl font-bold"
            >
              {value[key]}
            </output>
            <Button
              type="button"
              variant="secondary"
              aria-label={`Increase ${key}`}
              disabled={disabled}
              onClick={() => onChange({ ...value, [key]: value[key] + 1 })}
            >
              +
            </Button>
          </div>
        </section>
      ))}
    </div>
  );
}
