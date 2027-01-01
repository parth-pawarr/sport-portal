import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';

export function CorrectionPanel({ match, score, busy, onCorrect }) {
  const [reason, setReason] = useState('');
  const trimmed = reason.trim();
  const invalid = trimmed.length < 3 || trimmed.length > 500;

  return (
    <div className="mt-4 border-t border-line pt-4">
      <h3 className="text-lg font-semibold">Correct completed score</h3>
      <label
        className="mt-3 block text-sm font-semibold"
        htmlFor="correction-reason"
      >
        Correction reason (3–500 characters)
      </label>
      <textarea
        id="correction-reason"
        rows={2}
        maxLength={500}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        className="mt-1 w-full rounded border border-input bg-card px-3 py-2 text-ink"
      />
      <Button
        className="mt-3"
        disabled={busy || invalid}
        onClick={() =>
          onCorrect({
            score_detail: score,
            decided_by: match.decided_by ?? 'regular',
            ...(match.decided_by &&
            match.decided_by !== 'regular' &&
            match.winner_team_id
              ? { winner_team_id: match.winner_team_id }
              : {}),
            reason: trimmed,
          })
        }
      >
        Save correction
      </Button>
    </div>
  );
}
