import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { getApiError } from '../../../lib/http.js';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';
import { listSports } from '../../sports/api.js';
import { createTournament, getTournament, updateTournament } from '../api.js';
import { TournamentForm } from '../components/TournamentForm.jsx';

export function TournamentFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sports, setSports] = useState([]);
  const [tournament, setTournament] = useState(null);
  const [state, setState] = useState('loading');
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState(null);

  const load = useCallback(async () => {
    setState('loading');
    setLoadError('');
    try {
      const [availableSports, current] = await Promise.all([
        listSports(user.role === 'admin'),
        id ? getTournament(id) : Promise.resolve(null),
      ]);
      setSports(availableSports);
      setTournament(current);
      setState('ready');
    } catch (reason) {
      setLoadError(getApiError(reason).message);
      setState('error');
    }
  }, [id, user.role]);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(values) {
    setSubmitError(null);
    try {
      const saved = id
        ? await updateTournament(id, values)
        : await createTournament(values);
      navigate(`/tournaments/${saved.id}`);
    } catch (reason) {
      setSubmitError(getApiError(reason));
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold text-ink">
          {id ? 'Edit tournament' : 'Create tournament'}
        </h1>
        {state === 'loading' && (
          <p role="status" className="mt-5">
            Loading tournament form…
          </p>
        )}
        {state === 'error' && (
          <div className="mt-5">
            <p role="alert" className="text-red-700">
              {loadError}
            </p>
            <Button className="mt-3" onClick={load}>
              Retry
            </Button>
          </div>
        )}
        {state === 'ready' && (
          <div className="mt-6">
            {submitError && (
              <div className="mb-4">
                <p role="alert" className="text-red-700">
                  {submitError.message}
                </p>
                {Object.entries(submitError.fields ?? {}).map(
                  ([field, message]) => (
                    <p key={field} className="text-sm text-red-700">
                      {field}: {message}
                    </p>
                  ),
                )}
              </div>
            )}
            <TournamentForm
              tournament={tournament}
              sports={sports}
              onSubmit={submit}
              onCancel={() =>
                navigate(id ? `/tournaments/${id}` : '/tournaments')
              }
              error={submitError?.message}
            />
          </div>
        )}
        <Link
          to="/tournaments"
          className="mt-6 inline-block text-brand-700 underline"
        >
          Back to tournaments
        </Link>
      </Card>
    </main>
  );
}
