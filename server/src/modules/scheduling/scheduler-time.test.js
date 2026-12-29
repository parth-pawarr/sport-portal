import { describe, expect, it } from 'vitest';
const { scheduleMatches } = require('./scheduler');
const { localDateTimeToUtc } = require('./time');

const schedule = (duration) =>
  scheduleMatches({
    matches: [
      {
        id: 1,
        stage: 'round_robin',
        round: 1,
        match_no: 1,
        status: 'scheduled',
        is_bye: false,
      },
    ],
    venue_ids: [1],
    start_date: '2027-01-10',
    end_date: '2027-01-10',
    daily_start_time: '10:00',
    daily_end_time: '11:00',
    match_duration_minutes: duration,
    break_minutes_between_matches: 15,
    team_rest_minutes: 60,
    time_zone: 'Asia/Kolkata',
  });

describe('scheduler date and daily window boundaries', () => {
  it('allows a match ending exactly at daily_end_time and rejects one minute over', () => {
    expect(schedule(60).assignments).toHaveLength(1);
    expect(schedule(61).unscheduled[0].reason).toBe('NO_SLOT_AVAILABLE');
  });

  it('converts institute local time across the UTC date boundary', () => {
    expect(
      localDateTimeToUtc('2027-01-10T00:15', 'Asia/Kolkata').toISOString(),
    ).toBe('2027-01-09T18:45:00.000Z');
  });
});
