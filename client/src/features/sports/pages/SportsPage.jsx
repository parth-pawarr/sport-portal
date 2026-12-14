import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { getApiError } from '../../../lib/http.js';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import {
  createSport,
  listSports,
  setSportActive,
  updateSport,
} from '../api.js';
import { SportForm } from '../components/SportForm.jsx';

export function SportsPage() {
  const [sports, setSports] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');

  const loadSports = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setSports(await listSports(true));
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, []);

  useEffect(() => {
    loadSports();
  }, [loadSports]);

  async function submit(values) {
    setError('');
    try {
      if (editing) await updateSport(editing.id, values);
      else await createSport(values);
      setEditing(null);
      setNotice(editing ? 'Sport updated.' : 'Sport added.');
      await loadSports();
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  async function toggle(sport) {
    setError('');
    try {
      const updated = await setSportActive(sport.id, !sport.active);
      setSports((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold text-ink">Sports</h1>
        <section
          className="mt-6 max-w-2xl"
          aria-label={editing ? 'Edit sport' : 'Add sport'}
        >
          <h2 className="mb-4 text-xl font-semibold">
            {editing ? 'Edit sport' : 'Add a sport'}
          </h2>
          <SportForm
            sport={editing}
            onSubmit={submit}
            onCancel={() => setEditing(null)}
            error={state === 'error' ? '' : error}
          />
        </section>
        {notice && (
          <p className="mt-4 text-green-700" role="status">
            {notice}
          </p>
        )}
        {state === 'loading' && (
          <p className="mt-6" role="status">
            Loading sports…
          </p>
        )}
        {state === 'error' && (
          <div className="mt-6">
            <p role="alert" className="text-red-700">
              {error}
            </p>
            <Button className="mt-3" onClick={loadSports}>
              Retry
            </Button>
          </div>
        )}
        {state === 'ready' && sports.length === 0 && (
          <p className="mt-6">No sports found.</p>
        )}
        {state === 'ready' && sports.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Scoring type</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sports.map((sport) => (
                  <tr key={sport.id} className="border-t border-slate-200">
                    <td className="py-3">{sport.name}</td>
                    <td className="capitalize">{sport.scoring_type}</td>
                    <td>{sport.description || '—'}</td>
                    <td>{sport.active ? 'Active' : 'Inactive'}</td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => setEditing(sport)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => toggle(sport)}
                        >
                          {sport.active ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </main>
  );
}
