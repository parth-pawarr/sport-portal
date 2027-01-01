import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { SportTag } from '../../components/ui/SportTag.jsx';
import { StatusPill } from '../../components/ui/StatusPill.jsx';
import { getApiError } from '../../lib/http.js';
import { formatScheduledAt } from '../fixtures/time.js';
import { ScoreBreakdown } from '../matches/components/ScoreBreakdown.jsx';
import { getPublicMatch } from './api.js';
import { useMatchPolling } from './useMatchPolling.js';

export function PublicLiveMatchDetailPage() {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await getPublicMatch(id);
      setMatch(data);
      setError('');
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState((prev) => (prev === 'ready' ? 'ready' : 'error'));
    }
  }, [id]);

  useEffect(() => {
    setState('loading');
    load();
  }, [load]);

  const isLive = match?.status === 'live';
  useMatchPolling(load, { enabled: state === 'ready' && isLive });

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <Link className="underline" to="/live">
        ← Live scores
      </Link>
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
              {match.sport && <SportTag sport={match.sport} />}
              <span>
                {match.tournament_name} · Match {match.match_no}
              </span>
              {match.venue?.name && <span>· {match.venue.name}</span>}
              {match.scheduled_at && (
                <span>· {formatScheduledAt(match.scheduled_at)}</span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              {match.home_team?.name ?? 'To be decided'} {match.score_a ?? 0} –{' '}
              {match.score_b ?? 0} {match.away_team?.name ?? 'To be decided'}
            </h1>
            <p className="mt-2 text-sm text-white/80">
              {isLive
                ? 'Live updates every 5 seconds'
                : 'Live polling stopped (match not live)'}
            </p>
            {match.status_reason && (
              <p className="mt-2 text-sm text-white/90">
                Reason: {match.status_reason}
              </p>
            )}
          </section>
          <section className="mt-5" aria-label="Scorecard">
            <ScoreBreakdown match={match} />
          </section>
        </>
      )}
    </main>
  );
}
