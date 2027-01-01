import { Link } from 'react-router-dom';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { StatusPill } from '../../../components/ui/StatusPill.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { formatScheduledAt } from '../time.js';

function slotName(match, side) {
  const team = side === 'home' ? match.teamA : match.teamB;
  const publicName =
    side === 'home' ? match.home_team_name : match.away_team_name;
  const source = side === 'home' ? match.home_source : match.away_source;
  if (team?.name) return team.name;
  if (publicName) return publicName;
  if (match.is_bye && !source) return 'BYE';
  return source || 'To be decided';
}

function sectionsFor(matches) {
  const sections = new Map();
  for (const match of matches) {
    const round = match.round_number ?? match.round;
    const group = match.group_name ?? match.group_label;
    const title =
      match.stage === 'group'
        ? `${group ? `Group ${group} · ` : ''}Round ${round}`
        : `${match.stage === 'knockout' ? 'Knockout' : 'Round robin'} · Round ${round}`;
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title).push(match);
  }
  return sections;
}

export function FixturesList({
  matches,
  canEditSchedule = false,
  onEditSchedule,
  canOpenMatch = false,
}) {
  if (!matches.length) return <EmptyState title="No fixtures yet" />;
  return (
    <div className="space-y-5">
      {[...sectionsFor(matches)].map(([title, rows]) => (
        <section key={title}>
          <h3 className="mb-2 font-semibold text-ink">{title}</h3>
          <ul className="divide-y divide-line rounded-lg border border-line">
            {rows.map((match) => (
              <li
                key={match.id ?? match.match_number ?? match.match_no}
                className="flex flex-wrap items-center gap-3 p-3"
              >
                {canOpenMatch && match.id ? (
                  <Link
                    className="text-sm font-semibold text-navy underline"
                    to={`/matches/${match.id}`}
                  >
                    M{match.match_number ?? match.match_no}
                  </Link>
                ) : (
                  <span className="text-sm text-muted">
                    M{match.match_number ?? match.match_no}
                  </span>
                )}
                <span className="flex-1">
                  {slotName(match, 'home')} vs {slotName(match, 'away')}
                </span>
                <span className="w-full text-sm text-muted sm:w-auto">
                  {match.scheduled_at && (match.venue?.name || match.venue_name)
                    ? `${formatScheduledAt(match.scheduled_at)} · ${match.venue?.name || match.venue_name}`
                    : 'Not scheduled'}
                </span>
                {match.is_bye && <span className="font-semibold">BYE</span>}
                <StatusPill status={match.status} />
                {canEditSchedule &&
                  match.status === 'scheduled' &&
                  !match.is_bye && (
                    <Button
                      variant="secondary"
                      onClick={() => onEditSchedule(match)}
                    >
                      Edit time and venue
                    </Button>
                  )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
