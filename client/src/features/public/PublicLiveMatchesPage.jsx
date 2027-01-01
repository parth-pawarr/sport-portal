import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { SportTag } from '../../components/ui/SportTag.jsx';
import { StatusPill } from '../../components/ui/StatusPill.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicLiveMatches } from './api.js';
import { useMatchPolling } from './useMatchPolling.js';

export function PublicLiveMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const items = await listPublicLiveMatches();
      setMatches(items);
      setError('');
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState((prev) => (prev === 'ready' ? 'ready' : 'error'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useMatchPolling(load, { enabled: state !== 'error' });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <PageHeader
        title="Live scores"
        subtitle="Live matches update automatically every 5 seconds."
      />
      {state === 'loading' && (
        <p className="mt-4" role="status">
          Loading live matches…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}
      {state === 'ready' && !matches.length && (
        <div className="mt-4">
          <EmptyState
            title="No live matches right now"
            description="Check back when a scheduled match starts."
          />
        </div>
      )}
      {state === 'ready' && matches.length > 0 && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {matches.map((match) => (
            <Card key={match.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusPill status={match.status} />
                  {match.sport && <SportTag sport={match.sport} />}
                </div>
                <span className="text-sm text-muted">
                  {match.tournament_name} · M{match.match_no}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-bold text-ink">
                {match.home_team?.name ?? 'TBD'} {match.score_a ?? 0} –{' '}
                {match.score_b ?? 0} {match.away_team?.name ?? 'TBD'}
              </h2>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                <span>{match.venue?.name ?? 'Venue TBD'}</span>
                <Link
                  className="font-semibold text-navy underline"
                  to={`/matches/${match.id}/live`}
                >
                  View live scorecard →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
