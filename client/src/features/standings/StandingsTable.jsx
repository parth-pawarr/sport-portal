import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ErrorState } from '../../components/ui/ErrorState.jsx';
import { getApiError } from '../../lib/http.js';
import {
  getPublicStandings,
  getTournamentStandings,
  recalculateStandings,
} from './api.js';

const columns = [
  { key: 'rank', label: '#' },
  { key: 'team_name', label: 'Team' },
  { key: 'played', label: 'P' },
  { key: 'won', label: 'W' },
  { key: 'drawn', label: 'D' },
  { key: 'lost', label: 'L' },
  { key: 'goal_difference', label: 'Diff' },
  { key: 'points', label: 'Pts' },
];

export function StandingsTable({
  tournamentId,
  isPublic = false,
  canManage = false,
}) {
  const [rows, setRows] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const data = isPublic
        ? await getPublicStandings(tournamentId)
        : await getTournamentStandings(tournamentId);
      setRows(data);
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [tournamentId, isPublic]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleRecalculate() {
    setBusy(true);
    try {
      setRows(await recalculateStandings(tournamentId));
    } catch (reason) {
      setError(getApiError(reason).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-5 p-5" aria-label="Standings">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl">Standings</h2>
        {canManage && state === 'ready' && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={handleRecalculate}
          >
            {busy ? 'Recalculating…' : 'Recalculate'}
          </Button>
        )}
      </div>
      {state === 'loading' && (
        <p className="mt-4" role="status">
          Loading standings…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={load} />
        </div>
      )}
      {state === 'ready' && !rows.length && (
        <div className="mt-4">
          <EmptyState
            title="No standings yet"
            description="Standings update automatically as matches are completed."
          />
        </div>
      )}
      {state === 'ready' && rows.length > 0 && (
        <div className="mt-4">
          <DataTable
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.team_id}
          />
        </div>
      )}
    </Card>
  );
}
