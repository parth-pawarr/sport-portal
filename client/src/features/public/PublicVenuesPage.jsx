import { useCallback, useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicVenues } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicVenuesPage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setItems(await listPublicVenues());
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        title="Venues"
        description="Explore spaces where the games happen."
      />
      <PublicStates
        state={state}
        error={error}
        retry={load}
        empty="No venues are listed."
        isEmpty={items.length === 0}
        loading="Loading venues…"
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((venue) => (
            <li key={venue.id}>
              <Card className="h-full border-t-4 border-t-orange p-5">
                <h2 className="text-3xl">{venue.name}</h2>
                <p className="mt-3 capitalize text-muted">{venue.type}</p>
                <p className="mt-1">
                  {venue.location || 'Location not provided'}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </PublicStates>
    </main>
  );
}
