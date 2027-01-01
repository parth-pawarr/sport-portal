import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { changeMatchStatus, startMatch, updateScore } from '../api.js';
import { PointsEditor } from './PointsEditor.jsx';
import { CricketEditor } from './CricketEditor.jsx';
import { VolleyballEditor } from './VolleyballEditor.jsx';
import { ReasonDialog } from './ReasonDialog.jsx';

function initialScore(match) {
  if (match.score_detail) return match.score_detail;
  if (match.sport_type === 'cricket') {
    return {
      innings: [
        { team_id: match.home_team?.id, runs: 0, wickets: 0, overs: '0.0' },
      ],
    };
  }
  if (match.sport_type === 'volleyball') {
    return { sets: [{ a: 0, b: 0 }] };
  }
  return { home_points: 0, away_points: 0 };
}

export function MatchControl({ match, setMatch, onError }) {
  const [score, setScore] = useState(() => initialScore(match));
  const [dialogAction, setDialogAction] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setScore(initialScore(match));
  }, [match.id, match.version]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (action) => {
    setBusy(true);
    onError(null);
    try {
      await action();
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmReason = (reason) =>
    submit(async () => {
      const saved = await changeMatchStatus(match.id, dialogAction, reason);
      setMatch(saved);
      setDialogAction(null);
    });

  return (
    <section
      className="mt-5 rounded-lg border border-line bg-card p-5"
      aria-label="Match control"
    >
      <h2 className="text-2xl">Match control</h2>
      {match.status === 'scheduled' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            disabled={busy}
            onClick={() =>
              submit(async () => setMatch(await startMatch(match.id)))
            }
          >
            Start match
          </Button>
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => setDialogAction('cancel')}
          >
            Cancel match
          </Button>
        </div>
      )}
      {match.status === 'live' && (
        <>
          <div className="mt-4">
            {['football', 'kabaddi'].includes(match.sport_type) && (
              <PointsEditor
                value={score}
                onChange={setScore}
                match={match}
                disabled={busy}
              />
            )}
            {match.sport_type === 'cricket' && (
              <CricketEditor
                value={score}
                onChange={setScore}
                match={match}
                disabled={busy}
              />
            )}
            {match.sport_type === 'volleyball' && (
              <VolleyballEditor
                value={score}
                onChange={setScore}
                match={match}
                disabled={busy}
              />
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              disabled={busy}
              onClick={() =>
                submit(async () =>
                  setMatch(await updateScore(match.id, score, match.version)),
                )
              }
            >
              Save score
            </Button>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => setDialogAction('abandon')}
            >
              Abandon match
            </Button>
          </div>
        </>
      )}
      {['abandoned', 'cancelled'].includes(match.status) && (
        <p className="mt-3 text-muted">
          This match is {match.status}
          {match.status_reason ? `: ${match.status_reason}` : '.'}
        </p>
      )}
      {dialogAction && (
        <ReasonDialog
          title={
            dialogAction === 'abandon' ? 'Abandon match?' : 'Cancel match?'
          }
          confirmLabel={
            dialogAction === 'abandon' ? 'Confirm abandon' : 'Confirm cancel'
          }
          busy={busy}
          onCancel={() => setDialogAction(null)}
          onConfirm={handleConfirmReason}
        />
      )}
    </section>
  );
}
