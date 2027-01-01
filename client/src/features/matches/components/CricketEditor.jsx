import { Button } from '../../../components/ui/Button.jsx';

export function CricketEditor({ value, onChange, match, disabled }) {
  const innings = value.innings ?? [];
  const update = (index, key, raw) => {
    const next = innings.map((row) => ({ ...row }));
    next[index][key] = key === 'overs' ? raw : Number(raw);
    onChange({ innings: next });
  };
  const teamName = (teamId) =>
    String(teamId) === String(match.home_team?.id)
      ? (match.home_team?.name ?? 'Home')
      : (match.away_team?.name ?? 'Away');

  return (
    <div className="space-y-3">
      {innings.map((row, index) => (
        <fieldset key={index} className="rounded-lg border border-line p-4">
          <legend className="px-1 font-semibold">
            Innings {index + 1}: {teamName(row.team_id)}
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              ['runs', 'Runs', 'number', 0, undefined],
              ['wickets', 'Wickets', 'number', 0, 10],
              ['overs', 'Overs', 'text', undefined, undefined],
            ].map(([key, label, type, min, max]) => (
              <label className="grid gap-1 text-sm font-semibold" key={key}>
                {label}
                <input
                  aria-label={`${label} innings ${index + 1}`}
                  className="min-h-11 rounded border border-input bg-card px-3 font-normal text-ink"
                  type={type}
                  min={min}
                  max={max}
                  value={row[key]}
                  disabled={disabled}
                  onChange={(event) => update(index, key, event.target.value)}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {innings.length < 2 && (
        <Button
          type="button"
          variant="secondary"
          disabled={disabled}
          onClick={() =>
            onChange({
              innings: [
                ...innings,
                {
                  team_id:
                    String(innings[0]?.team_id) === String(match.home_team?.id)
                      ? match.away_team?.id
                      : match.home_team?.id,
                  runs: 0,
                  wickets: 0,
                  overs: '0.0',
                },
              ],
            })
          }
        >
          Add innings
        </Button>
      )}
    </div>
  );
}
