import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';

const deciderOptions = {
  football: [
    ['regular', 'Regular time'],
    ['penalties', 'Penalties'],
  ],
  kabaddi: [
    ['regular', 'Regular time'],
    ['golden_raid', 'Golden raid'],
  ],
  cricket: [
    ['regular', 'Regular innings'],
    ['super_over', 'Super over'],
  ],
  volleyball: [['regular', 'Regular sets']],
};

export function CompletionPanel({ match, busy, onComplete, onOpenWalkover }) {
  const options = deciderOptions[match.sport_type] ?? [['regular', 'Regular']];
  const [decidedBy, setDecidedBy] = useState('regular');
  const [winnerId, setWinnerId] = useState('');

  return (
    <div className="mt-5 border-t border-line pt-4">
      <h3 className="text-lg font-semibold">Declare result</h3>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          Decision method
          <select
            aria-label="Decision method"
            className="min-h-11 rounded border border-input bg-card px-3 font-normal text-ink"
            value={decidedBy}
            disabled={busy}
            onChange={(event) => setDecidedBy(event.target.value)}
          >
            {options.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {decidedBy !== 'regular' && (
          <label className="grid gap-1 text-sm font-semibold">
            Tie-breaker winner
            <select
              aria-label="Tie-breaker winner"
              className="min-h-11 rounded border border-input bg-card px-3 font-normal text-ink"
              value={winnerId}
              disabled={busy}
              onChange={(event) => setWinnerId(event.target.value)}
            >
              <option value="">Select team</option>
              {match.home_team && (
                <option value={match.home_team.id}>
                  {match.home_team.name}
                </option>
              )}
              {match.away_team && (
                <option value={match.away_team.id}>
                  {match.away_team.name}
                </option>
              )}
            </select>
          </label>
        )}
        <Button
          disabled={busy || (decidedBy !== 'regular' && !winnerId)}
          onClick={() =>
            onComplete({
              decided_by: decidedBy,
              ...(decidedBy !== 'regular'
                ? { winner_team_id: Number(winnerId) }
                : {}),
            })
          }
        >
          Complete match
        </Button>
        <Button variant="secondary" disabled={busy} onClick={onOpenWalkover}>
          Declare walkover
        </Button>
      </div>
    </div>
  );
}
