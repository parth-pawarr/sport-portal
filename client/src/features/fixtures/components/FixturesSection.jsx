import { useCallback, useEffect, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { FixturesList } from './FixturesList.jsx';
import { fixtureErrorMessage, generateFixtures, listFixtures } from '../api.js';
import { MatchScheduleDialog } from '../../scheduling/components/MatchScheduleDialog.jsx';
import { SchedulePanel } from '../../scheduling/components/SchedulePanel.jsx';

export function FixturesSection({ tournament, canManage }) {
  const [matches, setMatches] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [seed, setSeed] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [regenerate, setRegenerate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const load = useCallback(async () => {
    setState('loading');
    setError('');
    try {
      setMatches(await listFixtures(tournament.id));
      setState('ready');
    } catch (reason) {
      setError(fixtureErrorMessage(reason));
      setState('error');
    }
  }, [tournament.id]);
  useEffect(() => {
    load();
  }, [load]);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const options = { regenerate };
      if (seed.trim()) options.seed = seed.trim();
      setMatches(await generateFixtures(tournament.id, options));
      setConfirming(false);
      setState('ready');
    } catch (reason) {
      const code = reason?.response?.data?.error?.code ?? reason?.code;
      if (code === 'FIXTURES_EXIST') setRegenerate(true);
      setError(fixtureErrorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-5 p-5" aria-label="Fixtures">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl">Fixtures</h2>
        {canManage && state === 'ready' && (
          <div className="flex flex-wrap gap-2">
            {matches.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => {
                  setRegenerate(true);
                  setConfirming(true);
                }}
              >
                Regenerate
              </Button>
            )}
            <Button
              onClick={() => {
                setRegenerate(false);
                setConfirming(true);
              }}
            >
              Generate fixtures
            </Button>
          </div>
        )}
      </div>
      {state === 'loading' && (
        <p className="mt-4" role="status">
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
          <FixturesList
            matches={matches}
            canOpenMatch
            canEditSchedule={canManage}
            onEditSchedule={setEditingMatch}
          />
        </div>
      )}
      {canManage && state === 'ready' && (
        <SchedulePanel
          tournament={tournament}
          matches={matches}
          onScheduleChanged={load}
        />
      )}
      {error && state === 'ready' && (
        <p className="mt-3 text-red-700" role="alert">
          {error}
        </p>
      )}
      {confirming && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="fixture-confirm-title"
        >
          <div className="w-full max-w-md rounded-xl bg-card p-6 text-ink shadow-xl">
            <h3 id="fixture-confirm-title" className="text-2xl">
              {regenerate ? 'Regenerate fixtures?' : 'Generate fixtures?'}
            </h3>
            <p className="mt-3">
              Format: {tournament.format.replaceAll('_', ' ')} · Teams:{' '}
              {tournament.teams.length}
            </p>
            <label
              className="mt-4 block text-sm font-semibold"
              htmlFor="fixture-seed"
            >
              Advanced seed (optional)
            </label>
            <input
              id="fixture-seed"
              className="mt-1 min-h-11 w-full rounded border border-input bg-card px-3"
              value={seed}
              onChange={(event) => setSeed(event.target.value)}
            />
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </Button>
              <Button disabled={busy} onClick={submit}>
                {busy ? 'Working…' : regenerate ? 'Regenerate' : 'Generate'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {editingMatch && (
        <MatchScheduleDialog
          match={editingMatch}
          venues={(tournament.venues ?? []).filter(
            (venue) => venue.active !== false,
          )}
          onClose={() => setEditingMatch(null)}
          onSaved={load}
        />
      )}
    </Card>
  );
}
