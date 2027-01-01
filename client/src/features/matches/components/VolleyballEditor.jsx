import { Button } from '../../../components/ui/Button.jsx';

export function VolleyballEditor({ value, onChange, match, disabled }) {
  const sets = value.sets ?? [];
  const update = (index, side, raw) =>
    onChange({
      sets: sets.map((set, i) =>
        i === index ? { ...set, [side]: Number(raw) } : set,
      ),
    });

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-line bg-surface">
              <th className="p-3">Set</th>
              <th className="p-3">{match?.home_team?.name ?? 'Home'}</th>
              <th className="p-3">{match?.away_team?.name ?? 'Away'}</th>
            </tr>
          </thead>
          <tbody>
            {sets.map((set, index) => (
              <tr key={index} className="border-t border-line">
                <th className="p-3">{index + 1}</th>
                {['a', 'b'].map((side) => (
                  <td key={side} className="p-3">
                    <input
                      aria-label={`Set ${index + 1} ${side === 'a' ? 'home' : 'away'}`}
                      className="min-h-11 w-24 rounded border border-input bg-card px-3 text-ink"
                      type="number"
                      min="0"
                      value={set[side]}
                      disabled={disabled}
                      onChange={(event) =>
                        update(index, side, event.target.value)
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button
        type="button"
        variant="secondary"
        disabled={disabled}
        onClick={() => onChange({ sets: [...sets, { a: 0, b: 0 }] })}
      >
        Add set
      </Button>
    </div>
  );
}
