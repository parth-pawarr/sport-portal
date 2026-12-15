import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { getApiError } from '../../../lib/http.js';
import { getMyTeams } from '../api.js';

export function MyTeamsSection() {
  const [teams, setTeams] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setTeams(await getMyTeams());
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
    <section
      className="mt-6 border-t border-slate-200 pt-5"
      aria-label="My teams"
    >
      <h2 className="text-xl font-semibold">My teams</h2>
      {state === 'loading' && (
        <p role="status" className="mt-3">
          Loading your teams…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-3">
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <Button className="mt-2" onClick={load}>
            Retry
          </Button>
        </div>
      )}
      {state === 'ready' && teams.length === 0 && (
        <p className="mt-3">You are not on a team yet.</p>
      )}
      {state === 'ready' && teams.length > 0 && (
        <ul className="mt-3 space-y-2">
          {teams.map((team) => (
            <li key={team.id}>
              <Link
                className="text-brand-700 underline"
                to={`/teams/${team.id}`}
              >
                {team.name}
              </Link>
              <span className="ml-2 text-sm text-slate-600">
                {team.sport?.name}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
