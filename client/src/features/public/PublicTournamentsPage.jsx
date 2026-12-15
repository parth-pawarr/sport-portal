import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicTournaments } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicTournamentsPage() {
  const [filters, setFilters] = useState({ search: '', sport: '', status: '' });
  const [items, setItems] = useState([]); const [state, setState] = useState('loading'); const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading'); setError('');
    try { setItems((await listPublicTournaments({ ...filters, sport: filters.sport || undefined, status: filters.status || undefined })).items); setState('ready'); }
    catch (reason) { setError(getApiError(reason).message); setState('error'); }
  }, [filters]);
  useEffect(() => { load(); }, [load]);
  return <main className="mx-auto max-w-6xl px-5 py-8"><Card><h1 className="text-3xl font-bold">Tournaments</h1>
    <div className="mt-5 grid gap-3 sm:grid-cols-3">
      <label className="grid gap-1 text-sm">Search by name<input className="rounded-lg border border-slate-300 px-3 py-2" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></label>
      <label className="grid gap-1 text-sm">Sport<input className="rounded-lg border border-slate-300 px-3 py-2" value={filters.sport} onChange={(e) => setFilters({ ...filters, sport: e.target.value })} /></label>
      <label className="grid gap-1 text-sm">Status<select className="rounded-lg border border-slate-300 px-3 py-2" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All visible</option><option value="published">Published</option><option value="ongoing">Ongoing</option><option value="completed">Completed</option></select></label>
    </div>
    <PublicStates state={state} error={error} retry={load} empty="No tournaments match these filters." isEmpty={items.length === 0} loading="Loading tournaments…"><ul className="mt-5 divide-y divide-slate-200">{items.map((row) => <li className="py-4" key={row.id}><Link className="font-semibold text-brand-700 underline" to={`/tournaments/${row.id}`}>{row.name}</Link><p className="mt-1 text-sm text-slate-600">{row.sport} · {row.format.replaceAll('_', ' ')} · {row.start_date} – {row.end_date} · {row.status} · {row.team_count} teams</p></li>)}</ul></PublicStates>
  </Card></main>;
}
