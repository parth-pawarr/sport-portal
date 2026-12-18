import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { DataTable } from '../../../components/ui/DataTable.jsx';
import { Pagination } from '../../../components/ui/Pagination.jsx';
import { getApiError } from '../../../lib/http.js';
import { getPlayers } from '../api.js';
import { PageHeader } from '../../../components/ui/PageHeader.jsx';

export function PlayersListPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getPlayers({ search, page, limit: 10 })
      .then(setResult)
      .catch((reason) => setError(getApiError(reason).message))
      .finally(() => setLoading(false));
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);
  const totalPages = Math.max(
    1,
    Math.ceil((result?.total ?? 0) / (result?.limit ?? 10)),
  );

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        <PageHeader
          title="Players"
          description="Search player profiles and contact details."
        />
        <div className="mt-5 max-w-xl">
          <TextField
            label="Search name, enrollment number or department"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
        </div>
        {loading && (
          <p className="mt-5" role="status">
            Loading players…
          </p>
        )}
        {error && (
          <p className="mt-5 text-red-700" role="alert">
            {error}
          </p>
        )}
        {!loading && result?.items.length === 0 && (
          <p className="mt-5">No players found.</p>
        )}
        {!!result?.items.length && (
          <DataTable
            columns={[
              {
                key: 'name',
                label: 'Name',
                render: (player) => (
                  <Link
                    className="text-navy underline"
                    to={`/players/${player.id}`}
                  >
                    {player.name}
                  </Link>
                ),
              },
              { key: 'enrollment_no', label: 'Enrollment' },
              { key: 'department', label: 'Department' },
              { key: 'email', label: 'Email' },
            ]}
            rows={result.items}
            getRowKey={(player) => player.id}
          />
        )}
        <Pagination
          page={page}
          pages={totalPages}
          onPageChange={setPage}
          disabled={loading}
        />
      </Card>
    </main>
  );
}
