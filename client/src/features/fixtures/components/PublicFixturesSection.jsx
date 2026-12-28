import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { fixtureErrorMessage, listPublicFixtures } from '../api.js';
import { FixturesList } from './FixturesList.jsx';

export function PublicFixturesSection({ tournamentId }) {
  const [matches, setMatches] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setMatches(await listPublicFixtures(tournamentId));
      setState('ready');
    } catch (reason) {
      setError(fixtureErrorMessage(reason));
      setState('error');
    }
  }, [tournamentId]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <Card className="mt-5 p-5">
      <h2 className="text-3xl">Fixtures</h2>
      {state === 'loading' && (
        <p role="status" className="mt-4">
          Loading fixtures…
        </p>
      )}
      {state === 'error' && (
        <div className="mt-4">
          <p role="alert">{error}</p>
          <Button className="mt-2" onClick={load}>
            Retry
          </Button>
        </div>
      )}
      {state === 'ready' && (
        <div className="mt-4">
          <FixturesList matches={matches} />
        </div>
      )}
    </Card>
  );
}
