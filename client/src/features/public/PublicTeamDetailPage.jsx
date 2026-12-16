import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { SportTag } from '../../components/ui/SportTag.jsx';
import { getApiError } from '../../lib/http.js';
import { getPublicTeam } from './api.js';
import { PublicStates } from './PublicStates.jsx';

export function PublicTeamDetailPage() {
  const { id } = useParams();
  const [team, setTeam] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setTeam(await getPublicTeam(id));
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <Link
        className="mb-4 inline-flex min-h-11 items-center font-semibold underline"
        to="/tournaments"
      >
        ← Tournaments
      </Link>
      <PublicStates
        state={state}
        error={error}
        retry={load}
        loading="Loading team…"
      >
        {team && (
          <Card>
            <SportTag>{team.sport}</SportTag>
            <PageHeader title={team.name} description="Team roster" />
            <h2 className="text-3xl">Members</h2>
            {team.members.length ? (
              <ul className="mt-4 divide-y divide-line">
                {team.members.map((member, index) => (
                  <li className="py-3" key={`${member.name}-${index}`}>
                    {member.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted">No members listed.</p>
            )}
          </Card>
        )}
      </PublicStates>
    </main>
  );
}
