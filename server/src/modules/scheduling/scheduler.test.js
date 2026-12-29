import { describe, expect, it } from 'vitest';
const { scheduleMatches } = require('./scheduler');

const base = (matches, extra = {}) =>
  scheduleMatches({
    matches,
    venue_ids: [1, 2],
    start_date: '2027-01-10',
    end_date: '2027-01-10',
    daily_start_time: '10:00',
    daily_end_time: '14:00',
    match_duration_minutes: 60,
    break_minutes_between_matches: 15,
    team_rest_minutes: 60,
    time_zone: 'Asia/Kolkata',
    ...extra,
  });

const match = (id, round = 1, values = {}) => ({
  id,
  stage: 'round_robin',
  round,
  match_no: id,
  team_a_id: id * 2,
  team_b_id: id * 2 + 1,
  status: 'scheduled',
  is_bye: false,
  ...values,
});

describe('scheduleMatches', () => {
  it('avoids venue overlap and respects same-venue turnover', () => {
    const result = base([match(1), match(2)]);
    expect(result.assignments).toHaveLength(2);
    const [first, second] = result.assignments;
    if (first.venue_id === second.venue_id)
      expect(new Date(second.scheduled_at).valueOf()).toBeGreaterThanOrEqual(
        new Date(first.end_at).valueOf() + 15 * 60_000,
      );
    expect(first.venue_id).not.toBe(second.venue_id);
  });

  it('keeps a team at least team_rest_minutes apart', () => {
    const result = base([
      match(1, 1, { team_a_id: 90 }),
      match(2, 2, { team_b_id: 90 }),
    ]);
    const [first, second] = result.assignments;
    expect(new Date(second.scheduled_at).valueOf()).toBeGreaterThanOrEqual(
      new Date(first.end_at).valueOf() + 60 * 60_000,
    );
  });

  it('keeps same-venue matches apart by the venue turnover minutes', () => {
    const result = base([match(1), match(2)], {
      venue_ids: [1],
      daily_end_time: '13:00',
    });
    expect(result.assignments).toHaveLength(2);
    expect(
      Date.parse(result.assignments[1].scheduled_at),
    ).toBeGreaterThanOrEqual(
      Date.parse(result.assignments[0].end_at) + 15 * 60_000,
    );
  });

  it('returns DEPENDENCY_NOT_SCHEDULED when a feeder cannot be placed', () => {
    const result = base(
      [
        match(1, 1, { stage: 'knockout', next_match_id: 2 }),
        match(2, 2, { stage: 'knockout' }),
      ],
      {
        daily_start_time: '10:00',
        daily_end_time: '11:00',
        match_duration_minutes: 61,
      },
    );
    expect(result.unscheduled).toEqual([
      { match_id: 1, reason: 'NO_SLOT_AVAILABLE' },
      { match_id: 2, reason: 'DEPENDENCY_NOT_SCHEDULED' },
    ]);
  });

  it('starts knockout matches after their feeder matches plus rest', () => {
    const result = base([
      match(1, 1, { stage: 'knockout', next_match_id: 3 }),
      match(2, 1, { stage: 'knockout', next_match_id: 3 }),
      match(3, 2, { stage: 'knockout' }),
    ]);
    const feeders = result.assignments.slice(0, 2);
    const final = result.assignments[2];
    const latestEnd = Math.max(...feeders.map((row) => Date.parse(row.end_at)));
    expect(Date.parse(final.scheduled_at)).toBeGreaterThanOrEqual(
      latestEnd + 60 * 60_000,
    );
  });

  it('starts groups knockout after the whole group stage and rest', () => {
    const result = base(
      [
        match(1, 1, { stage: 'group', group_label: 'A' }),
        match(2, 1, { stage: 'group', group_label: 'B' }),
        match(3, 1, { stage: 'knockout' }),
      ],
      { tournament_format: 'groups_knockout' },
    );
    const groupEnd = Math.max(
      ...result.assignments
        .filter((row) => [1, 2].includes(row.match_id))
        .map((row) => Date.parse(row.end_at)),
    );
    expect(
      Date.parse(result.assignments[2].scheduled_at),
    ).toBeGreaterThanOrEqual(groupEnd + 60 * 60_000);
  });

  it('returns NO_SLOT_AVAILABLE when a match cannot fit in the daily window', () => {
    const result = base([match(1)], {
      daily_start_time: '10:00',
      daily_end_time: '11:00',
      match_duration_minutes: 61,
    });
    expect(result.unscheduled).toEqual([
      { match_id: 1, reason: 'NO_SLOT_AVAILABLE' },
    ]);
  });

  it('respects skip dates and ignores bye and non-scheduled rows', () => {
    const result = base(
      [
        match(1),
        match(2, 1, { is_bye: true }),
        match(3, 1, { status: 'completed' }),
      ],
      { skip_dates: ['2027-01-10'] },
    );
    expect(result.assignments).toEqual([]);
    expect(result.unscheduled).toEqual([
      { match_id: 1, reason: 'NO_SLOT_AVAILABLE' },
    ]);
  });

  it('is deterministic and another tournament booking blocks the venue', () => {
    const input = [match(1)];
    expect(base(input)).toEqual(base(input));
    const result = base(input, {
      daily_start_time: '10:00',
      daily_end_time: '11:00',
      bookings: [
        {
          match_id: 999,
          venue_id: 1,
          scheduled_at: '2027-01-10T04:30:00.000Z',
          end_at: '2027-01-10T05:30:00.000Z',
          team_ids: [],
        },
      ],
      venue_ids: [1],
    });
    expect(result.unscheduled[0].reason).toBe('NO_SLOT_AVAILABLE');
  });

  it('enforces team rest against a booking from another tournament', () => {
    const result = base([match(1, 2, { team_a_id: 90 })], {
      bookings: [
        {
          match_id: 999,
          venue_id: 2,
          scheduled_at: '2027-01-10T04:30:00.000Z',
          end_at: '2027-01-10T05:30:00.000Z',
          team_ids: [90],
          team_rest_minutes: 60,
        },
      ],
    });
    expect(
      Date.parse(result.assignments[0].scheduled_at),
    ).toBeGreaterThanOrEqual(
      Date.parse('2027-01-10T05:30:00.000Z') + 60 * 60_000,
    );
  });
});
