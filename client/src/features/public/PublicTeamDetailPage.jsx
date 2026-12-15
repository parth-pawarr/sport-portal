import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { getApiError } from '../../lib/http.js';
import { getPublicTeam } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicTeamDetailPage() {
  const { id } = useParams(); const [team, setTeam] = useState(null); const [state, setState] = useState('loading'); const [error, setError] = useState('');
  const load = useCallback(async () => { setState('loading'); setError(''); try { setTeam(await getPublicTeam(id)); setState('ready'); } catch (reason) { setError(getApiError(reason).message); setState('error'); } }, [id]);
  useEffect(() => { load(); }, [load]);
  return <main className="mx-auto max-w-4xl px-5 py-8"><Card><PublicStates state={state} error={error} retry={load} loading="Loading team…">{team && <><h1 className="text-3xl font-bold">{team.name}</h1><p className="mt-2">{team.sport}</p><h2 className="mt-7 text-xl font-semibold">Members</h2>{team.members.length ? <ul className="mt-2 list-disc pl-5">{team.members.map((member, i) => <li key={`${member.name}-${i}`}>{member.name}</li>)}</ul> : <p className="mt-2">No members listed.</p>}</>}</PublicStates></Card></main>;
}
