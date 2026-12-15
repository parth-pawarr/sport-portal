import { Button } from '../../../components/ui/Button.jsx';

export function TeamMembers({
  team,
  canManage,
  captainId,
  onCaptainChange,
  onSetCaptain,
  onRemove,
  busyId,
}) {
  const captain = team.members.find(
    (member) => String(member.id) === String(team.captain_player_id),
  );
  return (
    <section className="mt-6" aria-label="Team members">
      <h2 className="text-xl font-semibold">Members</h2>
      {team.members.length === 0 ? (
        <p className="mt-3">This team has no members yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-200">
          {team.members.map((member) => (
            <li
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <span>
                {member.name} · {member.department}
                {member.enrollment_no ? ` · ${member.enrollment_no}` : ''}
              </span>
              <div className="flex items-center gap-3">
                {String(member.id) === String(team.captain_player_id) && (
                  <span className="text-sm font-semibold">Captain</span>
                )}
                {canManage && (
                  <Button
                    variant="secondary"
                    disabled={busyId === member.id}
                    onClick={() => onRemove(member.id)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-sm text-slate-600">
        Captain: {captain?.name ?? 'Not assigned'}
      </p>
      {canManage && team.members.length > 0 && (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Choose captain
            <select
              value={captainId}
              onChange={(event) => onCaptainChange(event.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">Choose a member</option>
              {team.members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <Button disabled={!captainId} onClick={onSetCaptain}>
            Set captain
          </Button>
        </div>
      )}
    </section>
  );
}
