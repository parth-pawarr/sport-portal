import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '../../../components/ui/Button.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { getApiError } from '../../../lib/http.js';
import { RoleNavigation } from '../../auth/components/RoleNavigation.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';
import { listTeams } from '../../teams/api.js';
import { listVenues } from '../../venues/api.js';
import { FixturesSection } from '../../fixtures/components/FixturesSection.jsx';
import {
  addTournamentTeam,
  getTournament,
  publishTournament,
  removeTournamentTeam,
  replaceTournamentVenues,
} from '../api.js';
import { TournamentAssignmentEditor } from '../components/TournamentAssignmentEditor.jsx';
import { TournamentSummary } from '../components/TournamentSummary.jsx';

export function TournamentDetailPage({ showRoleNavigation = true }) {
  const { id } = useParams();
  const { user } = useAuth();
  const canManage = ['admin', 'coordinator'].includes(user.role);
  const [tournament, setTournament] = useState(null);
  const [teams, setTeams] = useState([]);
  const [venues, setVenues] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState('');
  const [seed, setSeed] = useState('');
  const [selectedVenues, setSelectedVenues] = useState([]);
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  const [missing, setMissing] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setState('loading');
    setError('');
    setMissing([]);
    try {
      const detail = await getTournament(id);
      setTournament(detail);
      setSelectedVenues(detail.venues.map((venue) => String(venue.id)));
      if (canManage) {
        const [teamResult, venueResult] = await Promise.all([
          listTeams({ sport_id: detail.sport_id, page: 1, limit: 100 }),
          listVenues({ page: 1, limit: 100 }),
        ]);
        setTeams(teamResult.items);
        setVenues(venueResult.items);
      }
      setState('ready');
    } catch (reason) {
      setError(getApiError(reason).message);
      setState('error');
    }
  }, [id, canManage]);
  useEffect(() => {
    load();
  }, [load]);

  async function act(action) {
    setBusy(true);
    setError('');
    setMissing([]);
    try {
      await action();
      await load();
    } catch (reason) {
      const parsed = getApiError(reason);
      setError(parsed.message);
      setMissing(parsed.fields?.missing ?? []);
    } finally {
      setBusy(false);
    }
  }
  const editTeams = canManage && tournament?.status === 'draft';
  const editVenues =
    canManage && ['draft', 'published'].includes(tournament?.status);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      <Card>
        {showRoleNavigation && <RoleNavigation />}
        {state === 'loading' && (
          <p role="status" className="mt-5">
            Loading tournament…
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
        {state === 'ready' && tournament && (
          <>
            <TournamentSummary
              tournament={tournament}
              id={id}
              canManage={canManage}
              busy={busy}
              onPublish={() => act(() => publishTournament(id))}
            />
            {missing.length > 0 && (
              <section
                className="mt-4 rounded-lg bg-amber-50 p-4 text-amber-950"
                aria-label="Missing publication requirements"
              >
                <h2 className="font-semibold">
                  Complete these items before publishing
                </h2>
                <ul className="mt-2 list-disc pl-5">
                  {missing.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {error && missing.length === 0 && (
              <p role="alert" className="mt-4 text-red-700">
                {error}
              </p>
            )}
            <TournamentAssignmentEditor
              tournament={tournament}
              teams={teams}
              venues={venues}
              selectedTeam={selectedTeam}
              setSelectedTeam={setSelectedTeam}
              seed={seed}
              setSeed={setSeed}
              selectedVenues={selectedVenues}
              setSelectedVenues={setSelectedVenues}
              canEditTeams={editTeams}
              canEditVenues={editVenues}
              busy={busy}
              error=""
              onAddTeam={() =>
                act(async () => {
                  await addTournamentTeam(
                    id,
                    Number(selectedTeam),
                    seed ? Number(seed) : undefined,
                  );
                  setSelectedTeam('');
                  setSeed('');
                })
              }
              onRemoveTeam={(teamId) =>
                act(() => removeTournamentTeam(id, teamId))
              }
              onSaveVenues={() =>
                act(() =>
                  replaceTournamentVenues(id, selectedVenues.map(Number)),
                )
              }
            />
            <FixturesSection tournament={tournament} canManage={canManage} />
          </>
        )}
        <Link
          to="/tournaments"
          className="mt-6 inline-block text-navy underline"
        >
          Back to tournaments
        </Link>
      </Card>
    </main>
  );
}
