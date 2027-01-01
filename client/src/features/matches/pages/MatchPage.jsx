import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorState } from '../../../components/ui/ErrorState.jsx';
import { StatusPill } from '../../../components/ui/StatusPill.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';
import { formatScheduledAt } from '../../fixtures/time.js';
import { getMatch, matchErrorCode, matchErrorMessage } from '../api.js';
import { MatchControl } from '../components/MatchControl.jsx';
import { ScoreBreakdown } from '../components/ScoreBreakdown.jsx';

export function MatchPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const canControl = ['admin', 'coordinator'].includes(user.role);
  const [match, setMatch] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setMatch(await getMatch(id));
      setState('ready');
    } catch (reason) {
      setError(matchErrorMessage(reason));
      setState('error');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleActionError = async (reason) => {
    if (!reason) return setError('');
    if (matchErrorCode(reason) === 'VERSION_CONFLICT') {
      try {
        setMatch(await getMatch(id));
      } catch {
        await load();
      }
    }
    setError(matchErrorMessage(reason));
  };

  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <Link
        className="underline"
        to={match ? `/tournaments/${match.tournament_id}` : '/tournaments'}
      >
        ← Tournament
      </Link>
      <h1 className="mt-4 text-5xl">Match</h1>
      {state === 'loading' && (
        <p className="mt-4" role="status">
          Loading match…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}
      {state === 'ready' && match && (
        <>
          <section className="mt-4 rounded-xl bg-navy p-6 text-white">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill status={match.status} />
              <span>Match {match.match_no}</span>
              {match.venue?.name && <span>· {match.venue.name}</span>}
              {match.scheduled_at && (
                <span>· {formatScheduledAt(match.scheduled_at)}</span>
              )}
            </div>
            <h2 className="mt-3 text-3xl">
              {match.home_team?.name ?? 'To be decided'} {match.score_a ?? ''} –{' '}
              {match.score_b ?? ''} {match.away_team?.name ?? 'To be decided'}
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Started:{' '}
              {match.started_at
                ? new Date(match.started_at).toLocaleString()
                : 'Not started'}
              {match.ended_at &&
                ` · Ended: ${new Date(match.ended_at).toLocaleString()}`}
            </p>
            {match.status_reason && (
              <p className="mt-2 text-sm text-white/90">
                Reason: {match.status_reason}
              </p>
            )}
          </section>
          {error && (
            <p role="alert" className="mt-3 text-red-700">
              {error}
            </p>
          )}
          <section className="mt-5" aria-label="Score summary">
            <ScoreBreakdown match={match} />
          </section>
          {canControl && (
            <MatchControl
              match={match}
              setMatch={setMatch}
              onError={handleActionError}
            />
          )}
        </>
      )}
    </main>
  );
}
