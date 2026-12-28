import { describe, expect, it } from 'vitest';
const { assertDistinctTeams } = require('./service');

describe('fixture pairing guard', () => {
  it('rejects a fixture pairing with the same team on both sides', () => {
    let error;
    try {
      assertDistinctTeams([{ team_a_id: 15, team_b_id: 15 }]);
    } catch (reason) {
      error = reason;
    }
    expect(error.code).toBe('INVALID_FIXTURE_PAIRING');
  });

  it('allows distinct teams and placeholder slots', () => {
    expect(() =>
      assertDistinctTeams([
        { team_a_id: 15, team_b_id: 16 },
        { team_a_id: 15, team_b_id: null },
      ]),
    ).not.toThrow();
  });
});
