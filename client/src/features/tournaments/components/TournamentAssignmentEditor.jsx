import { Button } from '../../../components/ui/Button.jsx';

export function TournamentAssignmentEditor({
  tournament,
  teams,
  venues,
  selectedTeam,
  setSelectedTeam,
  seed,
  setSeed,
  selectedVenues,
  setSelectedVenues,
  onAddTeam,
  onRemoveTeam,
  onSaveVenues,
  canEditTeams,
  canEditVenues,
  busy,
  error,
}) {
  const enteredIds = new Set(tournament.teams.map((team) => String(team.id)));
  const availableTeams = teams.filter(
    (team) => !enteredIds.has(String(team.id)),
  );
  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-2">
      <section aria-label="Tournament teams">
        <h2 className="text-xl font-semibold">
          Teams ({tournament.teams.length})
        </h2>
        {tournament.teams.length === 0 ? (
          <p className="mt-2">No teams entered yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-200">
            {tournament.teams.map((team) => (
              <li
                key={team.id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span>
                  {team.name}
                  {team.TournamentTeam?.seed
                    ? ` · Seed ${team.TournamentTeam.seed}`
                    : ''}
                </span>
                {canEditTeams && (
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={() => onRemoveTeam(team.id)}
                  >
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {canEditTeams && (
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="grid gap-1.5 text-sm font-medium">
              Add team of {tournament.sport.name}
              <select
                value={selectedTeam}
                onChange={(event) => setSelectedTeam(event.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Choose team</option>
                {availableTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Seed (optional)
              <input
                type="number"
                min="1"
                value={seed}
                onChange={(event) => setSeed(event.target.value)}
                className="w-28 rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <Button disabled={!selectedTeam || busy} onClick={onAddTeam}>
              Add team
            </Button>
            {availableTeams.length === 0 && (
              <p>No more teams available for this sport.</p>
            )}
          </div>
        )}
      </section>
      <section aria-label="Tournament venues">
        <h2 className="text-xl font-semibold">
          Venues ({tournament.venues.length})
        </h2>
        {tournament.venues.length === 0 && !canEditVenues && (
          <p className="mt-2">No venues assigned.</p>
        )}
        {canEditVenues ? (
          <>
            {venues.length === 0 ? (
              <p className="mt-2">No venues available.</p>
            ) : (
              <fieldset className="mt-3 grid gap-2">
                <legend className="text-sm text-slate-600">
                  Select venues and save to replace the assignment list.
                </legend>
                {venues.map((venue) => (
                  <label key={venue.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedVenues.includes(String(venue.id))}
                      onChange={(event) =>
                        setSelectedVenues((current) =>
                          event.target.checked
                            ? [...current, String(venue.id)]
                            : current.filter((id) => id !== String(venue.id)),
                        )
                      }
                    />
                    {venue.name} · {venue.type}
                  </label>
                ))}
              </fieldset>
            )}
            <Button
              className="mt-3"
              variant="secondary"
              disabled={busy}
              onClick={onSaveVenues}
            >
              Save venues
            </Button>
          </>
        ) : (
          <ul className="mt-3 list-disc pl-5">
            {tournament.venues.map((venue) => (
              <li key={venue.id}>
                {venue.name} · {venue.type}
              </li>
            ))}
          </ul>
        )}
      </section>
      {error && (
        <p role="alert" className="text-red-700 lg:col-span-2">
          {error}
        </p>
      )}
    </div>
  );
}
