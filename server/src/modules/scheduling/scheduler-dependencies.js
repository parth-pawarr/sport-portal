const { addMinutes } = require('./time');

function compareMatch(a, b) {
  const priority = (stage) => (stage === 'knockout' ? 1 : 0);
  return (
    priority(a.stage) - priority(b.stage) ||
    a.round - b.round ||
    a.match_no - b.match_no ||
    Number(a.id) - Number(b.id)
  );
}

function dependencyStart(match, matches, timeline, options) {
  const relevant = [];
  for (const feeder of matches) {
    if (
      !feeder.is_bye &&
      String(feeder.next_match_id) === String(match.id) &&
      feeder.status === 'scheduled'
    )
      relevant.push(feeder);
  }
  if (
    match.stage === 'knockout' &&
    options.tournament_format === 'groups_knockout' &&
    match.round === 1
  )
    relevant.push(
      ...matches.filter(
        (row) =>
          row.stage === 'group' && !row.is_bye && row.status === 'scheduled',
      ),
    );
  let latest = null;
  for (const feeder of new Map(
    relevant.map((row) => [String(row.id), row]),
  ).values()) {
    const scheduled = timeline.get(String(feeder.id));
    if (!scheduled) return { blocked: true };
    const end = scheduled.end_at
      ? new Date(scheduled.end_at)
      : addMinutes(
          new Date(scheduled.scheduled_at),
          options.match_duration_minutes,
        );
    if (!latest || end > latest) latest = end;
  }
  return { after: latest && addMinutes(latest, options.team_rest_minutes) };
}

module.exports = { compareMatch, dependencyStart };
