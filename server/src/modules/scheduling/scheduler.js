const { compareMatch, dependencyStart } = require('./scheduler-dependencies');
const { findSlot } = require('./scheduler-search');

function scheduleMatches(input) {
  const options = {
    ...input,
    skip_dates: input.skip_dates ?? [],
    venue_ids: input.venue_ids ?? [],
    break_minutes_between_matches: input.break_minutes_between_matches ?? 15,
    team_rest_minutes: input.team_rest_minutes ?? 60,
    time_zone: input.time_zone ?? 'Asia/Kolkata',
  };
  const matches = input.matches ?? [];
  const bookings = [...(input.bookings ?? [])];
  const timeline = new Map(
    bookings
      .filter((row) => row.match_id != null)
      .map((row) => [String(row.match_id), row]),
  );
  const candidates = matches
    .filter((row) => row.status === 'scheduled' && !row.is_bye && !row.locked)
    .sort(compareMatch);
  const assignments = [];
  const unscheduled = [];
  for (const match of candidates) {
    const dependency = dependencyStart(match, matches, timeline, options);
    if (dependency.blocked) {
      unscheduled.push({
        match_id: match.id,
        reason: 'DEPENDENCY_NOT_SCHEDULED',
      });
      continue;
    }
    const assignment = findSlot(match, options, dependency.after, bookings);
    if (!assignment) {
      unscheduled.push({ match_id: match.id, reason: 'NO_SLOT_AVAILABLE' });
      continue;
    }
    assignment.scheduled_at = assignment.scheduled_at.toISOString();
    assignment.end_at = assignment.end_at.toISOString();
    assignments.push(assignment);
    bookings.push({
      ...assignment,
      break_minutes_between_matches: options.break_minutes_between_matches,
      team_rest_minutes: options.team_rest_minutes,
    });
    timeline.set(String(match.id), assignment);
  }
  return {
    assignments,
    unscheduled,
    warnings: unscheduled.map(({ match_id, reason }) => ({ match_id, reason })),
  };
}

module.exports = { scheduleMatches };
