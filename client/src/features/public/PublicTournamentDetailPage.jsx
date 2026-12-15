import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { getApiError } from '../../lib/http.js';
import { getPublicTournament } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicTournamentDetailPage() {
  const { id } = useParams(); const [item, setItem] = useState(null); const [state, setState] = useState('loading'); const [error, setError] = useState('');
  const load = useCallback(async () => { setState('loading'); setError(''); try { setItem(await getPublicTournament(id)); setState('ready'); } catch (reason) { setError(getApiError(reason).message); setState('error'); } }, [id]);
  useEffect(() => { load(); }, [load]);
  return <main className="mx-auto max-w-4xl px-5 py-8"><Card><PublicStates state={state} error={error} retry={load} loading="Loading tournament…">
    {item && <><h1 className="text-3xl font-bold">{item.name}</h1><p className="mt-2 capitalize text-slate-600">{item.sport} · {item.format.replaceAll('_', ' ')} · {item.status}</p><p className="mt-3">{item.start_date} – {item.end_date}</p>
      <section className="mt-7"><h2 className="text-xl font-semibold">Venues</h2>{item.venues.length ? <ul className="mt-2 list-disc pl-5">{item.venues.map((venue, i) => <li key={`${venue.name}-${i}`}>{venue.name}</li>)}</ul> : <p className="mt-2">No venues listed.</p>}</section>
      <section className="mt-7"><h2 className="text-xl font-semibold">Teams ({item.team_count})</h2>{item.teams.length ? <ul className="mt-2 list-disc pl-5">{item.teams.map((team) => <li key={team.id}><Link className="text-brand-700 underline" to={`/teams/${team.id}`}>{team.name}</Link></li>)}</ul> : <p className="mt-2">No teams listed.</p>}</section>
      <section className="mt-7"><h2 className="text-xl font-semibold">Rules summary</h2><p className="mt-2">Points: win {item.rules_summary.points.win}, draw {item.rules_summary.points.draw}, loss {item.rules_summary.points.loss}.</p><p className="mt-1">Tie-break order: {item.rules_summary.tie_break_order.join(' → ')}</p></section>
    </>}
  </PublicStates><Link className="mt-6 inline-block text-brand-700 underline" to="/tournaments">Back to tournaments</Link></Card></main>;
}
