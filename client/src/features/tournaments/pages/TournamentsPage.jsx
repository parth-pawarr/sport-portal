import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { getApiError } from '../../../lib/http.js';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';
import { listSports } from '../../sports/api.js';
import { deleteTournament, listTournaments } from '../api.js';
import { TournamentDeleteDialog } from '../components/TournamentDeleteDialog.jsx';
import { TournamentTable } from '../components/TournamentTable.jsx';
import { TournamentFilters } from '../components/TournamentFilters.jsx';

const formats = ['knockout', 'round_robin', 'groups_knockout'];
const statuses = ['draft', 'published', 'ongoing', 'completed'];
const pageSize = 10;

export function TournamentsPage({ showRoleNavigation = true }) {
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
      <Card>
        {showRoleNavigation && <RoleNavigation />}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-ink">Tournaments</h1>
          {canManage && (
            <Link
              to="/tournaments/new"
              className="rounded-lg bg-brand-600 px-4 py-2 font-semibold text-white"
            >
              Create tournament
            </Link>
          )}
        </div>
        <TournamentFilters
          filters={filters}
          sports={sports}
          formats={formats}
          statuses={roleStatuses}
          onChange={changeFilter}
        />
        {state === 'loading' && (
          <p role="status" className="mt-5">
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
          <p className="mt-5">No tournaments found.</p>
        )}
        {state === 'ready' && result.items.length > 0 && (
          <TournamentTable
            items={result.items}
            canManage={canManage}
            onEdit={(row) => navigate(`/tournaments/${row.id}/edit`)}
            onDelete={setConfirming}
          />
        )}
        {state === 'ready' && (
          <div className="mt-5 flex items-center gap-3">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span>
              Page {page} of {pages}
            </span>
            <Button
              variant="secondary"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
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
