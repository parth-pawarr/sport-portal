import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Chip } from '../../components/ui/Chip.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';
import { SportTag } from '../../components/ui/SportTag.jsx';
import { StatusPill } from '../../components/ui/StatusPill.jsx';
import { TextField } from '../../components/ui/TextField.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { getApiError } from '../../lib/http.js';
import { listPublicTournaments } from './api.js';
import { PublicStates } from './PublicStates.jsx';

const sports = ['Football', 'Cricket', 'Volleyball', 'Kabaddi'];

export function PublicTournamentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: '',
    sport: searchParams.get('sport') ?? '',
    status: searchParams.get('status') ?? '',
  });
  const [items, setItems] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setItems(
        (
          await listPublicTournaments({
            ...filters,
            sport: filters.sport || undefined,
            status: filters.status || undefined,
          })
        ).items,
      );
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [filters]);
  useEffect(() => {
    load();
  }, [load]);
  function chooseSport(sport) {
    setFilters((current) => ({ ...current, sport }));
    setSearchParams(sport ? { sport: sport.toLowerCase() } : {});
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <PageHeader
        title="Tournaments"
        description="Find the next tournament and follow your teams."
      />
      <Card className="mb-6 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" aria-label="Filter by sport">
          {['All', ...sports].map((sport) => (
            <Chip
              key={sport}
              selected={
                (filters.sport || '').toLowerCase() ===
                (sport === 'All' ? '' : sport.toLowerCase())
              }
              onClick={() =>
                chooseSport(sport === 'All' ? '' : sport.toLowerCase())
              }
            >
              {sport}
            </Chip>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            label="Search by name"
            value={filters.search}
            onChange={(event) =>
              setFilters({ ...filters, search: event.target.value })
            }
          />
          <Select
            label="Status"
            value={filters.status}
            onChange={(event) =>
              setFilters({ ...filters, status: event.target.value })
            }
          >
            <option value="">All visible statuses</option>
            <option value="published">Published</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </Select>
        </div>
      </Card>
      <PublicStates
        state={state}
        error={error}
        retry={load}
        empty="No tournaments match these filters."
        isEmpty={items.length === 0}
        loading="Loading tournaments…"
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item, index) => (
            <Card
              key={item.id}
              className={`border-t-4 p-5 ${['border-t-orange', 'border-t-lime', 'border-t-navy-3'][index % 3]}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SportTag>{item.sport}</SportTag>
                <StatusPill status={item.status} />
              </div>
              <h2 className="mt-4 text-3xl">
                <Link
                  className="hover:underline"
                  to={`/tournaments/${item.id}`}
                >
                  {item.name}
                </Link>
              </h2>
              <p className="mt-3 capitalize text-muted">
                {item.format.replaceAll('_', ' ')}
              </p>
              <p className="mt-1 text-sm text-muted">
                {item.start_date} – {item.end_date}
              </p>
              <p className="mt-3 font-semibold">{item.team_count} teams</p>
            </Card>
          ))}
        </div>
      </PublicStates>
    </main>
  );
}
