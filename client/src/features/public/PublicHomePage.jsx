import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card.jsx';
import { SportTag } from '../../components/ui/SportTag.jsx';
import { StatusPill } from '../../components/ui/StatusPill.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicTournaments } from './api.js';
import { PublicStates } from './PublicStates.jsx';

const sports = [
  { name: 'Football', style: 'bg-navy text-white' },
  { name: 'Cricket', style: 'bg-lime text-navy' },
  { name: 'Volleyball', style: 'bg-orange-soft text-navy' },
  { name: 'Kabaddi', style: 'bg-navy-3 text-white' },
];

export function PublicHomePage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setItems(
        (await listPublicTournaments({ status: 'published', limit: 5 })).items,
      );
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
    <main>
      <section className="bg-navy px-4 py-16 text-white sm:px-8 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="font-semibold uppercase tracking-[0.2em] text-muted-dark-light">
            K.K. Wagh Institute Sports
          </p>
          <h1 className="mt-4 max-w-4xl text-6xl sm:text-8xl">
            Play. Compete. <span className="text-lime">Win.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base text-muted-dark-light sm:text-lg">
            Explore published tournaments, participating teams and sports venues
            across the institute.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-11 items-center rounded-lg bg-lime px-5 font-semibold text-navy hover:bg-lime-hover"
              to="/tournaments"
            >
              Browse tournaments
            </Link>
            <Link
              className="inline-flex min-h-11 items-center rounded-lg border border-white px-5 font-semibold text-white hover:bg-navy-2"
              to="/tournaments?status=ongoing"
            >
              Watch live scores
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <header className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-muted">
            Find your game
          </p>
          <h2 className="mt-2 text-4xl">Choose your sport</h2>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sports.map((sport) => (
            <Link
              key={sport.name}
              to={`/tournaments?sport=${sport.name.toLowerCase()}`}
              className={`flex min-h-28 items-end rounded-xl p-5 font-display text-3xl font-extrabold uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime ${sport.style}`}
            >
              {sport.name}
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-8">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-muted">
              The action ahead
            </p>
            <h2 className="mt-2 text-4xl">Upcoming tournaments</h2>
          </div>
          <Link
            className="min-h-11 content-center font-semibold text-ink underline"
            to="/tournaments"
          >
            View all tournaments
          </Link>
        </header>
        <PublicStates
          state={state}
          error={error}
          retry={load}
          empty="No published tournaments yet."
          isEmpty={items.length === 0}
          loading="Loading tournaments…"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item.id} className="border-t-4 border-t-orange p-5">
                <div className="flex items-center justify-between gap-2">
                  <SportTag>{item.sport}</SportTag>
                  <StatusPill status={item.status} />
                </div>
                <h3 className="mt-4 text-3xl">
                  <Link to={`/tournaments/${item.id}`}>{item.name}</Link>
                </h3>
                <p className="mt-2 text-sm text-muted">
                  {item.start_date} – {item.end_date} · {item.team_count} teams
                </p>
                <p className="mt-2 text-sm text-muted">
                  Explore published tournaments
                </p>
              </Card>
            ))}
          </div>
        </PublicStates>
      </section>
      <footer className="flex flex-wrap items-center justify-center gap-5 bg-navy px-4 py-7 text-sm text-muted-dark-light sm:px-8">
        <span>K.K. Wagh Sports Portal · Play. Compete. Win.</span>
        <Link className="underline" to="/venues">
          Browse venues
        </Link>
      </footer>
    </main>
  );
}
