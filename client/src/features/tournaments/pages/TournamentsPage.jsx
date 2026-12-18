import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { listSports } from '../../sports/api.js';
import { deleteTournament, listTournaments } from '../api.js';
import { TournamentDeleteDialog } from '../components/TournamentDeleteDialog.jsx';
import { TournamentFilters } from '../components/TournamentFilters.jsx';
import { PageHeader } from '../../../components/ui/PageHeader.jsx';
import { SportTag } from '../../../components/ui/SportTag.jsx';
import { StatusPill } from '../../../components/ui/StatusPill.jsx';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { Pagination } from '../../../components/ui/Pagination.jsx';

const formats = ['knockout', 'round_robin', 'groups_knockout'];
const statuses = ['draft', 'published', 'ongoing', 'completed'];
const pageSize = 10;

export function TournamentsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = ['admin', 'coordinator'].includes(user.role);
  const roleStatuses = canManage
    ? statuses
    : statuses.filter((status) => status !== 'draft');
  const [sports, setSports] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    sport_id: '',
    status: '',
    format: '',
  });
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(null);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const [list, availableSports] = await Promise.all([
        listTournaments({
          ...filters,
          sport_id: filters.sport_id || undefined,
          status: filters.status || undefined,
          format: filters.format || undefined,
          page,
          limit: pageSize,
        }),
        listSports(user.role === 'admin'),
      ]);
      setResult(list);
      setSports(availableSports);
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [filters, page, user.role]);
  useEffect(() => {
    load();
  }, [load]);

  async function remove() {
    try {
      await deleteTournament(confirming.id);
      setConfirming(null);
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
      setConfirming(null);
    }
  }
  function changeFilter(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }
  const pages = Math.max(1, Math.ceil((result?.total ?? 0) / pageSize));

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      <PageHeader
        title="Tournaments"
        description="Browse and manage tournament entries."
        actions={
          canManage && (
            <Link
              to="/tournaments/new"
              className="inline-flex min-h-11 items-center rounded-lg bg-lime px-4 font-semibold text-navy hover:bg-lime-hover"
            >
              Create tournament
            </Link>
          )
        }
      />
      <Card className="p-4 sm:p-5">
        <TournamentFilters
          filters={filters}
          sports={sports}
          formats={formats}
          statuses={roleStatuses}
          onChange={changeFilter}
        />
        {state === 'loading' && (
          <p role="status" className="mt-5 text-muted">
            Loading tournaments…
          </p>
        )}
        {state === 'error' && (
          <div className="mt-5">
            <p role="alert" className="text-red-700">
              {error}
            </p>
            <Button className="mt-3" onClick={load}>
              Retry
            </Button>
          </div>
        )}
        {state === 'ready' && result.items.length === 0 && (
          <EmptyState>No tournaments found.</EmptyState>
        )}
        {state === 'ready' && result.items.length > 0 && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {result.items.map((row, index) => (
              <Card
                key={row.id}
                className={`border-t-4 p-5 ${['border-t-orange', 'border-t-lime', 'border-t-navy-3'][index % 3]}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SportTag>{row.sport?.name}</SportTag>
                  <StatusPill status={row.status} />
                </div>
                <h2 className="mt-4 text-3xl">
                  <Link
                    className="hover:underline"
                    to={`/tournaments/${row.id}`}
                  >
                    {row.name}
                  </Link>
                </h2>
                <p className="mt-2 capitalize text-muted">
                  {row.format.replaceAll('_', ' ')}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {row.start_date} – {row.end_date}
                </p>
                <p className="mt-3 font-semibold">
                  {Number.isInteger(row.team_count) &&
                    `${row.team_count} teams`}
                </p>
                {canManage && row.status === 'draft' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => navigate(`/tournaments/${row.id}/edit`)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setConfirming(row)}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
        {state === 'ready' && (
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        )}
        {confirming && (
          <TournamentDeleteDialog
            tournament={confirming}
            onConfirm={remove}
            onCancel={() => setConfirming(null)}
          />
        )}
      </Card>
    </main>
  );
}
