import { describe, expect, it } from 'vitest';
const { knockout } = require('./knockout');
const { roundRobin } = require('./roundRobin');
const { groupsKnockout, distributeGroups } = require('./groupsKnockout');
const teams = (n) => Array.from({ length: n }, (_, i) => i + 1);

describe('knockout', () => {
  it.each([2, 3, 5, 8, 13])('builds a linked bracket for %i teams', (n) => {
    const matches = knockout(teams(n));
    const size = 2 ** Math.ceil(Math.log2(n));
    expect(matches).toHaveLength(size - 1);
    expect(matches.filter((m) => m.is_bye)).toHaveLength(size - n);
    expect(matches.filter((m) => !m.next_key)).toHaveLength(1);
    for (const match of matches.filter((m) => m.next_key)) {
      const next = matches.find((m) => m.key === match.next_key);
      expect(next.round_number).toBe(match.round_number + 1);
      if (match.is_bye) {
        expect(
          next[match.next_slot === 'home' ? 'team_a_id' : 'team_b_id'],
        ).toBe(match.winner_team_id);
      }
    }
  });
});

describe('round robin', () => {
  it.each([4, 5, 6])('schedules every pair once for %i teams', (n) => {
    const first = roundRobin(teams(n));
    expect(first).toHaveLength((n * (n - 1)) / 2);
    const pairs = first.map((m) => [m.team_a_id, m.team_b_id].sort().join('-'));
    expect(new Set(pairs).size).toBe(first.length);
    for (const round of new Set(first.map((m) => m.round_number))) {
      const ids = first
        .filter((m) => m.round_number === round)
        .flatMap((m) => [m.team_a_id, m.team_b_id]);
      expect(new Set(ids).size).toBe(ids.length);
    }
    const double = roundRobin(teams(n), { round_robin_legs: 2 });
    expect(double).toHaveLength(first.length * 2);
    first.forEach((m, i) => {
      expect(double[i + first.length]).toMatchObject({
        team_a_id: m.team_b_id,
        team_b_id: m.team_a_id,
      });
    });
  });
});

describe('groups knockout', () => {
  it.each([6, 9, 12, 16])(
    'balances %i teams and separates group qualifiers',
    (n) => {
      const groups = distributeGroups(teams(n), 5);
      const sizes = groups.map((g) => g.length);
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(3);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
      const matches = groupsKnockout(teams(n));
      const bracket = matches.filter((m) => m.stage === 'knockout');
      expect(bracket).toHaveLength(
        2 ** Math.ceil(Math.log2(groups.length * 2)) - 1,
      );
      for (const m of bracket.filter(
        (item) => item.round_number === 1 && !item.is_bye,
      )) {
        expect(m.home_source.split(' ')[1]).not.toBe(
          m.away_source.split(' ')[1],
        );
      }
    },
  );
  it('rejects impossible groups and supports reproducible shuffling', () => {
    expect(() => groupsKnockout(teams(5))).toThrow(RangeError);
    expect(() =>
      groupsKnockout(teams(6), { group_size: 3, teams_advancing_per_group: 4 }),
    ).toThrow(RangeError);
    expect(knockout(teams(13), {}, 42)).toEqual(knockout(teams(13), {}, 42));
    expect(knockout(teams(13), {}, 42)).not.toEqual(
      knockout(teams(13), {}, 43),
    );
  });
});
