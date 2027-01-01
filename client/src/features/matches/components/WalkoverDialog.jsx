import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';

export function WalkoverDialog({ match, busy, onCancel, onConfirm }) {
  const [winnerId, setWinnerId] = useState('');
  const [reason, setReason] = useState('');
  const trimmed = reason.trim();
  const invalid = !winnerId || trimmed.length < 3 || trimmed.length > 500;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkover-title"
    >
      <div className="w-full max-w-md rounded-xl bg-card p-6 text-ink shadow-xl">
        <h3 id="walkover-title" className="text-2xl">
          Declare walkover
        </h3>
        <label className="mt-4 block text-sm font-semibold">
          Winning team
          <select
            aria-label="Walkover winner"
            className="mt-1 min-h-11 w-full rounded border border-input bg-card px-3 font-normal text-ink"
            value={winnerId}
            onChange={(event) => setWinnerId(event.target.value)}
          >
            <option value="">Select team</option>
            {match.home_team && (
              <option value={match.home_team.id}>{match.home_team.name}</option>
            )}
            {match.away_team && (
              <option value={match.away_team.id}>{match.away_team.name}</option>
            )}
          </select>
        </label>
        <label
          className="mt-4 block text-sm font-semibold"
          htmlFor="walkover-reason"
        >
          Reason (3–500 characters)
        </label>
        <textarea
          id="walkover-reason"
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          className="mt-1 w-full rounded border border-input bg-card px-3 py-2 text-ink"
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            Back
          </Button>
          <Button
            disabled={busy || invalid}
            onClick={() => onConfirm(Number(winnerId), trimmed)}
          >
            {busy ? 'Working…' : 'Confirm walkover'}
          </Button>
        </div>
      </div>
    </div>
  );
}
