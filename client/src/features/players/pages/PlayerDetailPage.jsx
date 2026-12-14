import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';
import { getApiError } from '../../../lib/http.js';
import { getPlayer, setPlayerStatus, updatePlayer } from '../api.js';
import { PlayerForm } from '../components/PlayerForm.jsx';

export function PlayerDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    getPlayer(id)
      .then(setPlayer)
      .catch((reason) => setError(getApiError(reason).message))
      .finally(() => setLoading(false));
  }, [id]);

  async function save(values) {
    setError('');
    try {
      setPlayer(await updatePlayer(id, values));
      setSaved(true);
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  async function toggleStatus() {
    const status = player.status === 'active' ? 'inactive' : 'active';
    setError('');
    try {
      setPlayer(await setPlayerStatus(id, status));
    } catch (reason) {
      setError(getApiError(reason).message);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-5 py-10">
      <Card>
        <RoleNavigation />
        <h1 className="mt-8 text-3xl font-bold text-ink">Player details</h1>
        {loading && (
          <p role="status" className="mt-5">
            Loading player…
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 text-red-700">
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="mt-4 text-green-700">
            Profile saved.
          </p>
        )}
        {player && (
          <>
            <p className="mt-4">
              {player.name} · {player.email} · {player.phone}
            </p>
            <p className="mt-2">Status: {player.status}</p>
            {isAdmin ? (
              <>
                <div className="mt-5">
                  <PlayerForm
                    initialValues={player}
                    onSubmit={save}
                    submitLabel="Correct details"
                  />
                </div>
                <Button
                  className="mt-4"
                  variant="secondary"
                  onClick={toggleStatus}
                >
                  {player.status === 'active'
                    ? 'Deactivate player'
                    : 'Reactivate player'}
                </Button>
              </>
            ) : (
              <p className="mt-4">
                {player.enrollment_no} · {player.department} · Year{' '}
                {player.year}
              </p>
            )}
          </>
        )}
      </Card>
    </main>
  );
}
