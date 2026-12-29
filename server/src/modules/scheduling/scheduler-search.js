const { addMinutes, ceilMinute, localDateTimeToUtc } = require('./time');
const { firstConflict } = require('./conflicts');

function dateStrings(startDate, endDate, skipDates) {
  const skipped = new Set(skipDates);
  const result = [];
  const cursor = new Date(`${startDate}T00:00:00.000Z`);
  const last = new Date(`${endDate}T00:00:00.000Z`);
  while (cursor <= last) {
    const value = cursor.toISOString().slice(0, 10);
    if (!skipped.has(value)) result.push(value);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return result;
}

function findSlot(match, options, earliest, bookings) {
  const dates = dateStrings(
    options.start_date,
    options.end_date,
    options.skip_dates,
  );
  const from = options.daily_start_time.split(':').map(Number);
  const to = options.daily_end_time.split(':').map(Number);
  const firstMinute = from[0] * 60 + from[1];
  const lastMinute = to[0] * 60 + to[1] - options.match_duration_minutes;
  if (firstMinute > lastMinute) return null;
  const venues = [...options.venue_ids].sort((a, b) => Number(a) - Number(b));
  for (const date of dates) {
    for (let minute = firstMinute; minute <= lastMinute; minute++) {
      const local = `${date}T${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
      const start = localDateTimeToUtc(local, options.time_zone);
      if (earliest && start < ceilMinute(earliest)) continue;
      const end = addMinutes(start, options.match_duration_minutes);
      for (const venue_id of venues) {
        const proposed = {
          match_id: match.id,
          venue_id,
          scheduled_at: start,
          end_at: end,
          team_ids: [match.team_a_id, match.team_b_id].filter(Boolean),
        };
        if (
          !firstConflict(
            proposed,
            bookings,
            options.break_minutes_between_matches,
            options.team_rest_minutes,
          )
        )
          return proposed;
      }
    }
  }
  return null;
}

module.exports = { dateStrings, findSlot };
