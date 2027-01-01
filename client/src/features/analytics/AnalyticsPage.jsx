import { useCallback, useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { getApiError } from '../../lib/http.js';
import { getMyAnalytics } from './api.js';

export function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setData(await getMyAnalytics());
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = Object.entries(data?.totals ?? {});

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <PageHeader
        title="My performance"
        subtitle="Career statistics and tournament achievements."
      />
      {state === 'loading' && (
        <p className="mt-4" role="status">
          Loading analytics…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}
      {state === 'ready' && data && (
        <div className="mt-6 space-y-6">
          <Card className="p-5">
            <h2 className="text-2xl">
              Summary ({data.matches_recorded} matches)
            </h2>
            {!totals.length ? (
              <div className="mt-3">
                <EmptyState title="No match stats recorded yet" />
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {totals.map(([metric, value]) => (
                  <div
                    key={metric}
                    className="rounded-lg border border-line p-3"
                  >
                    <p className="text-xs uppercase text-muted">{metric}</p>
                    <p className="mt-1 text-2xl font-bold">{value}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="text-2xl">Achievements</h2>
            {!data.achievements.length ? (
              <div className="mt-3">
                <EmptyState title="No achievements yet" />
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {data.achievements.map((item) => (
                  <li key={item.id} className="flex justify-between py-2">
                    <span className="font-semibold">{item.title}</span>
                    <span className="text-sm text-muted">
                      {item.tournament?.name}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </main>
  );
}
