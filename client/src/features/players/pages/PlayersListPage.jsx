import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { TextField } from '../../../components/ui/TextField.jsx';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { getApiError } from '../../../lib/http.js';
import { getPlayers } from '../api.js';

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
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold text-ink">Players</h1>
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
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Enrollment</th>
                  <th>Department</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((player) => (
                  <tr key={player.id} className="border-t border-slate-200">
                    <td className="py-3">
                      <Link
                        className="text-brand-700 underline"
                        to={`/players/${player.id}`}
                      >
                        {player.name}
                      </Link>
                    </td>
                    <td>{player.enrollment_no}</td>
                    <td>{player.department}</td>
                    <td>{player.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-5 flex items-center gap-3">
          <Button
            variant="secondary"
            disabled={page <= 1 || loading}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span>
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            disabled={page >= totalPages || loading}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </Card>
    </main>
  );
}
