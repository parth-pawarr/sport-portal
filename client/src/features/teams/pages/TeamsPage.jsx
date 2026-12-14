import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { listSports } from '../../sports/api.js';
import { createTeam, deleteTeam, listTeams, updateTeam } from '../api.js';
import { TeamDeleteDialog } from '../components/TeamDeleteDialog.jsx';
import { TeamForm } from '../components/TeamForm.jsx';
import { TeamsTable } from '../components/TeamsTable.jsx';

const pageSize = 10;

export function TeamsPage() {
  const { user } = useAuth();
  const canManage = user.role === 'admin';
  const [sports, setSports] = useState([]);
  const [search, setSearch] = useState('');
  const [sportId, setSportId] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      const [teams, sportsList] = await Promise.all([
        listTeams({
          search,
          sport_id: sportId || undefined,
          page,
          limit: pageSize,
        }),
        listSports(canManage),
      ]);
      setResult(teams);
      setSports(sportsList);
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [search, sportId, page, canManage]);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(values) {
    setError('');
    try {
      if (editing) await updateTeam(editing.id, values);
      else await createTeam(values);
      setNotice(editing ? 'Team updated.' : 'Team created.');
      setEditing(null);
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  async function remove() {
    try {
      await deleteTeam(confirming.id);
      setConfirming(null);
      setNotice('Team deleted.');
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
      setConfirming(null);
    }
  }

  const pages = Math.max(1, Math.ceil((result?.total ?? 0) / pageSize));

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold text-ink">Teams</h1>
        {canManage && state === 'ready' && (
          <section
            className="mt-6 max-w-2xl"
            aria-label={editing ? 'Edit team' : 'Create team'}
          >
            <h2 className="mb-4 text-xl font-semibold">
              {editing ? 'Edit team' : 'Create a team'}
            </h2>
            <TeamForm
              team={editing}
              sports={sports}
              onSubmit={submit}
              onCancel={() => setEditing(null)}
              error={state === 'error' ? '' : error}
            />
          </section>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <TextField
            label="Search by team name"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <div className="grid gap-1.5">
            <label
              htmlFor="team-sport-filter"
              className="text-sm font-medium text-slate-700"
            >
              Filter by sport
            </label>
            <select
              id="team-sport-filter"
              value={sportId}
              onChange={(event) => {
                setPage(1);
                setSportId(event.target.value);
              }}
              className="rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">All sports</option>
              {sports.map((sport) => (
                <option key={sport.id} value={sport.id}>
                  {sport.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        {state === 'loading' && (
          <p role="status" className="mt-5">
            Loading teams…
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
        {notice && (
          <p role="status" className="mt-4 text-green-700">
            {notice}
          </p>
        )}
        {state === 'ready' && result?.items.length === 0 && (
          <p className="mt-5">No teams found.</p>
        )}
        {state === 'ready' && !!result?.items.length && (
          <TeamsTable
            teams={result.items}
            canManage={canManage}
            onEdit={setEditing}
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
          <TeamDeleteDialog
            team={confirming}
            onConfirm={remove}
            onCancel={() => setConfirming(null)}
          />
        )}
      </Card>
    </main>
  );
}
