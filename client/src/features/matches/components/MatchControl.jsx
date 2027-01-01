import { useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import {
  changeMatchStatus,
  completeMatch,
  correctMatch,
  startMatch,
  updateScore,
  walkoverMatch,
} from '../api.js';
import { PointsEditor } from './PointsEditor.jsx';
import { CricketEditor } from './CricketEditor.jsx';
import { VolleyballEditor } from './VolleyballEditor.jsx';
import { ReasonDialog } from './ReasonDialog.jsx';
import { CompletionPanel } from './CompletionPanel.jsx';
import { WalkoverDialog } from './WalkoverDialog.jsx';
import { CorrectionPanel } from './CorrectionPanel.jsx';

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

function SportEditor({ match, score, setScore, busy }) {
  if (['football', 'kabaddi'].includes(match.sport_type)) {
    return (
      <PointsEditor
        value={score}
        onChange={setScore}
        match={match}
        disabled={busy}
      />
    );
  }
  if (match.sport_type === 'cricket') {
    return (
      <CricketEditor
        value={score}
        onChange={setScore}
        match={match}
        disabled={busy}
      />
    );
  }
  if (match.sport_type === 'volleyball') {
    return (
      <VolleyballEditor
        value={score}
        onChange={setScore}
        match={match}
        disabled={busy}
      />
    );
  }
  return null;
}

export function MatchControl({ match, setMatch, onError }) {
  const [score, setScore] = useState(() => initialScore(match));
  const [dialogAction, setDialogAction] = useState(null);
  const [walkoverOpen, setWalkoverOpen] = useState(false);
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
            onClick={() => setWalkoverOpen(true)}
          >
            Declare walkover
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
            <SportEditor
              match={match}
              score={score}
              setScore={setScore}
              busy={busy}
            />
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
          <CompletionPanel
            match={match}
            busy={busy}
            onOpenWalkover={() => setWalkoverOpen(true)}
            onComplete={(payload) =>
              submit(async () =>
                setMatch(
                  await completeMatch(match.id, {
                    ...payload,
                    score_detail: score,
                  }),
                ),
              )
            }
          />
        </>
      )}
      {match.status === 'completed' && (
        <>
          <div className="mt-4">
            <SportEditor
              match={match}
              score={score}
              setScore={setScore}
              busy={busy}
            />
          </div>
          <CorrectionPanel
            match={match}
            score={score}
            busy={busy}
            onCorrect={(payload) =>
              submit(async () =>
                setMatch(await correctMatch(match.id, payload)),
              )
            }
          />
        </>
      )}
      {['abandoned', 'cancelled', 'walkover'].includes(match.status) && (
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
          onConfirm={(reason) =>
            submit(async () => {
              setMatch(await changeMatchStatus(match.id, dialogAction, reason));
              setDialogAction(null);
            })
          }
        />
      )}
      {walkoverOpen && (
        <WalkoverDialog
          match={match}
          busy={busy}
          onCancel={() => setWalkoverOpen(false)}
          onConfirm={(winnerId, reason) =>
            submit(async () => {
              setMatch(await walkoverMatch(match.id, winnerId, reason));
              setWalkoverOpen(false);
            })
          }
        />
      )}
    </section>
  );
}
