import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { SportTag } from '../../components/ui/SportTag.jsx';
import { StatusPill } from '../../components/ui/StatusPill.jsx';
import { getApiError } from '../../lib/http.js';
import { getPublicTournament } from './api.js';
import { PublicStates } from './PublicStates.jsx';
import { PublicFixturesSection } from '../fixtures/components/PublicFixturesSection.jsx';

export function PublicTournamentDetailPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setItem(await getPublicTournament(id));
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
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <Link
        className="mb-4 inline-flex min-h-11 items-center font-semibold underline"
        to="/tournaments"
      >
        ← Back to tournaments
      </Link>
      <PublicStates
        state={state}
        error={error}
        retry={load}
        loading="Loading tournament…"
      >
        {item && (
          <>
            <section className="rounded-xl bg-navy p-6 text-white sm:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <SportTag>{item.sport}</SportTag>
                <StatusPill status={item.status} />
              </div>
              <h1 className="mt-5 text-5xl text-white sm:text-7xl">
                {item.name}
              </h1>
              <p className="mt-3 capitalize text-muted-dark-light">
                {item.format.replaceAll('_', ' ')} · {item.start_date} –{' '}
                {item.end_date}
              </p>
              <p className="mt-2 text-sm text-muted-dark-light">
                {item.team_count} teams entered
              </p>
            </section>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <Card>
                <h2 className="text-3xl">Teams ({item.team_count})</h2>
                {item.teams.length ? (
                  <ul className="mt-4 divide-y divide-line">
                    {item.teams.map((team) => (
                      <li className="py-3" key={team.id}>
                        <Link
                          className="font-semibold underline"
                          to={`/teams/${team.id}`}
                        >
                          {team.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-muted">No teams listed.</p>
                )}
              </Card>
              <div className="grid gap-5">
                <Card>
                  <h2 className="text-3xl">Rules</h2>
                  <p className="mt-4">
                    Points: win {item.rules_summary.points.win}, draw{' '}
                    {item.rules_summary.points.draw}, loss{' '}
                    {item.rules_summary.points.loss}.
                  </p>
                  <p className="mt-2 text-muted">
                    Tie-break order:{' '}
                    {item.rules_summary.tie_break_order.join(' → ')}
                  </p>
                </Card>
                <Card>
                  <h2 className="text-3xl">Venues</h2>
                  {item.venues.length ? (
                    <ul className="mt-3 list-inside list-disc">
                      {item.venues.map((venue, index) => (
                        <li key={`${venue.name}-${index}`}>{venue.name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-muted">No venues listed.</p>
                  )}
                </Card>
              </div>
            </div>
            <PublicFixturesSection tournamentId={id} />
          </>
        )}
      </PublicStates>
    </main>
  );
}
