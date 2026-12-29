function interval(value) {
  const start = new Date(value.scheduled_at ?? value.start_at);
  const end = value.end_at
    ? new Date(value.end_at)
    : new Date(start.valueOf() + value.duration_minutes * 60_000);
  return { ...value, start, end };
}

function separated(start, end, otherStart, otherEnd, gap) {
  const startAt = new Date(start).valueOf();
  const endAt = new Date(end).valueOf();
  const otherStartAt = new Date(otherStart).valueOf();
  const otherEndAt = new Date(otherEnd).valueOf();
  return (
    startAt >= otherEndAt + gap * 60_000 || otherStartAt >= endAt + gap * 60_000
  );
}

function firstConflict(candidate, bookings, breakMinutes, restMinutes) {
  const proposed = interval(candidate);
  for (const raw of bookings) {
    if (String(raw.match_id) === String(candidate.match_id)) continue;
    const booked = interval(raw);
    if (
      candidate.venue_id != null &&
      String(candidate.venue_id) === String(booked.venue_id) &&
      !separated(
        proposed.start,
        proposed.end,
        booked.start,
        booked.end,
        Math.max(breakMinutes, booked.break_minutes_between_matches ?? 0),
      )
    )
      return { kind: 'venue', booking: raw };
    const shared = (candidate.team_ids ?? []).some((id) =>
      (booked.team_ids ?? []).some((other) => String(id) === String(other)),
    );
    if (
      shared &&
      !separated(
        proposed.start,
        proposed.end,
        booked.start,
        booked.end,
        Math.max(restMinutes, booked.team_rest_minutes ?? 0),
      )
    )
      return { kind: 'team', booking: raw };
  }
  return null;
}

module.exports = { firstConflict, interval, separated };
