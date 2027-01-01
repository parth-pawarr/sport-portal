import { EmptyState } from '../../../components/ui/EmptyState.jsx';

export function ScoreBreakdown({ match }) {
  const detail = match.score_detail;
  if (!detail) {
    return (
      <EmptyState
        title="No score recorded yet"
        description="Scores will appear here once the match begins."
      />
    );
  }
  const teamName = (teamId) =>
    String(teamId) === String(match.home_team?.id)
      ? (match.home_team?.name ?? 'Home')
      : (match.away_team?.name ?? 'Away');

  if (match.sport_type === 'cricket') {
    return (
      <div className="space-y-2">
        {(detail.innings ?? []).map((row, index) => (
          <div
            key={`${row.team_id}-${index}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3"
          >
            <span className="font-semibold">{teamName(row.team_id)}</span>
            <span>
              {row.runs}/{row.wickets} ({row.overs} ov)
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (match.sport_type === 'volleyball') {
    return (
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-line bg-surface">
              <th className="p-3">Set</th>
              <th className="p-3">{match.home_team?.name ?? 'Home'}</th>
              <th className="p-3">{match.away_team?.name ?? 'Away'}</th>
            </tr>
          </thead>
          <tbody>
            {(detail.sets ?? []).map((set, index) => (
              <tr key={index} className="border-t border-line">
                <th className="p-3">{index + 1}</th>
                <td className="p-3">{set.a}</td>
                <td className="p-3">{set.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 text-center">
      <div className="rounded-lg border border-line p-3">
        <p className="text-sm text-muted">{match.home_team?.name ?? 'Home'}</p>
        <p className="text-2xl font-bold">{detail.home_points}</p>
      </div>
      <div className="rounded-lg border border-line p-3">
        <p className="text-sm text-muted">{match.away_team?.name ?? 'Away'}</p>
        <p className="text-2xl font-bold">{detail.away_points}</p>
      </div>
    </div>
  );
}
