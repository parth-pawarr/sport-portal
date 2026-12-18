import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { getApiError } from '../../../lib/http.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { createVenue, deleteVenue, listVenues, updateVenue } from '../api.js';
import { VenueForm } from '../components/VenueForm.jsx';
import { VenueTable } from '../components/VenueTable.jsx';
import { VenueDeleteDialog } from '../components/VenueDeleteDialog.jsx';
import { PageHeader } from '../../../components/ui/PageHeader.jsx';

const pageSize = 10;

export function VenuesPage({ showRoleNavigation = true }) {
  const { user } = useAuth();
  const canManage = ['admin', 'coordinator'].includes(user.role);
  const isAdmin = user.role === 'admin';
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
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
      setResult(
        await listVenues({
          search,
          type: type || undefined,
          page,
          limit: pageSize,
        }),
      );
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [search, type, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(values) {
    setError('');
    try {
      if (editing) await updateVenue(editing.id, values);
      else await createVenue(values);
      setEditing(null);
      setNotice(editing ? 'Venue updated.' : 'Venue added.');
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  async function removeVenue() {
    try {
      await deleteVenue(confirming.id);
      setConfirming(null);
      setNotice('Venue deleted.');
      await load();
    } catch (reason) {
      setError(getApiError(reason).message);
      setConfirming(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil((result?.total ?? 0) / pageSize));

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        {showRoleNavigation && <RoleNavigation />}
        <PageHeader
          title="Venues"
          description="Manage the spaces used for tournaments."
        />
        {canManage && (
          <section
            className="mt-6 max-w-2xl"
            aria-label={editing ? 'Edit venue' : 'Add venue'}
          >
            <h2 className="mb-4 text-xl font-semibold">
              {editing ? 'Edit venue' : 'Add a venue'}
            </h2>
            <VenueForm
              venue={editing}
              onSubmit={submit}
              onCancel={() => setEditing(null)}
              error={state === 'error' ? '' : error}
            />
          </section>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <TextField
            label="Search by name"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <div className="grid gap-1.5">
            <label
              htmlFor="filter-type"
              className="text-sm font-medium text-muted"
            >
              Filter by type
            </label>
            <select
              id="filter-type"
              value={type}
              onChange={(event) => {
                setPage(1);
                setType(event.target.value);
              }}
              className="rounded-lg border border-input px-3 py-2"
            >
              <option value="">All types</option>
              <option value="ground">Ground</option>
              <option value="court">Court</option>
            </select>
          </div>
        </div>
        {state === 'loading' && (
          <p className="mt-5" role="status">
            Loading venues…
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
          <p className="mt-5">No venues found.</p>
        )}
        {state === 'ready' && !!result?.items.length && (
          <VenueTable
            venues={result.items}
            canManage={canManage}
            isAdmin={isAdmin}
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
              Page {page} of {totalPages}
            </span>
            <Button
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        )}
        {confirming && (
          <VenueDeleteDialog
            venue={confirming}
            onConfirm={removeVenue}
            onCancel={() => setConfirming(null)}
          />
        )}
      </Card>
    </main>
  );
}
