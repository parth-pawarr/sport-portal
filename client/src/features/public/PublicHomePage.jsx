import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicTournaments } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicHomePage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading'); setError('');
    try { setItems((await listPublicTournaments({ status: 'published', limit: 5 })).items); setState('ready'); }
    catch (reason) { setError(getApiError(reason).message); setState('error'); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[1.2fr_1fr] md:py-14">
    <Card><p className="text-sm font-semibold uppercase tracking-widest text-brand-700">Sports Portal</p><h1 className="mt-3 text-3xl font-bold md:text-5xl">K.K. Wagh Institute sports</h1><p className="mt-4 max-w-xl text-slate-600">Explore published tournaments, participating teams and sports venues across the institute.</p><Link className="mt-6 inline-block rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white" to="/tournaments">Browse tournaments</Link></Card>
    <Card><h2 className="text-2xl font-bold">Latest tournaments</h2><PublicStates state={state} error={error} retry={load} empty="No published tournaments yet." isEmpty={items.length === 0} loading="Loading tournaments…">
      <ul className="mt-4 divide-y divide-slate-200">{items.map((item) => <li className="py-3" key={item.id}><Link className="font-semibold text-brand-700 underline" to={`/tournaments/${item.id}`}>{item.name}</Link><p className="text-sm text-slate-600">{item.sport} · {item.start_date} · {item.status}</p></li>)}</ul>
    </PublicStates></Card>
  </main>;
}
