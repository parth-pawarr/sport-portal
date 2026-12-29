const { scheduleMatches } = require('./scheduler');
const data = require('./data');

function eligibleMatches(matches, overwrite) {
  return matches.filter(
    (match) =>
      match.status === 'scheduled' &&
      !match.is_bye &&
      match.score_a == null &&
      match.score_b == null &&
      (overwrite || (match.venue_id == null && match.scheduled_at == null)),
  );
}

async function createPlan(tournament, matches, body, transaction) {
  const options = data.optionsFor(tournament, body);
  const eligible = eligibleMatches(matches, body.overwrite);
  const excluded = eligible.map((row) => row.id);
  const bookings = await data.bookedIntervals(excluded, transaction);
  const candidates = new Set(excluded.map(String));
  const result = scheduleMatches({
    ...options,
    matches: matches.map((row) => ({
      ...row.get({ plain: true }),
      locked: !candidates.has(String(row.id)),
    })),
    bookings,
  });
  return { ...result, eligible, bookings, options };
}

module.exports = { createPlan, eligibleMatches };
