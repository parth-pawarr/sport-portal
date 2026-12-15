import { useCallback, useEffect, useState } from 'react';
import { Card } from '../../components/ui/Card.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicVenues } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicVenuesPage() {
  const [items, setItems] = useState([]); const [state, setState] = useState('loading'); const [error, setError] = useState('');
  const load = useCallback(async () => { setState('loading'); setError(''); try { setItems(await listPublicVenues()); setState('ready'); } catch (reason) { setError(getApiError(reason).message); setState('error'); } }, []);
  useEffect(() => { load(); }, [load]);
  return <main className="mx-auto max-w-6xl px-5 py-8"><Card><h1 className="text-3xl font-bold">Venues</h1><PublicStates state={state} error={error} retry={load} empty="No venues are listed." isEmpty={items.length === 0} loading="Loading venues…"><ul className="mt-5 grid gap-4 sm:grid-cols-2">{items.map((venue) => <li className="rounded-xl border border-slate-200 p-4" key={venue.id}><h2 className="font-semibold">{venue.name}</h2><p className="capitalize text-slate-600">{venue.type}</p><p>{venue.location || 'Location not provided'}</p></li>)}</ul></PublicStates></Card></main>;
}
