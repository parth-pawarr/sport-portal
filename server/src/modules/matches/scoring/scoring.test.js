import { describe, expect, it } from 'vitest';

const football = require('./football');
const kabaddi = require('./kabaddi');
const cricket = require('./cricket');
const volleyball = require('./volleyball');

describe('sport score models', () => {
  it('validates and summarizes football and kabaddi points', () => {
    expect(
      football.summarize(
        football.validateScore({ home_points: 2, away_points: 1 }),
      ),
    ).toEqual({ score_a: 2, score_b: 1 });
    expect(
      kabaddi.summarize(
        kabaddi.validateScore({ home_points: 0, away_points: 7 }),
      ),
    ).toEqual({ score_a: 0, score_b: 7 });
    expect(() =>
      football.validateScore({ home_points: -1, away_points: 2 }),
    ).toThrow();
    expect(() =>
      kabaddi.validateScore({ home_points: 1.2, away_points: 2 }),
    ).toThrow();
  });

  it('validates cricket innings, wickets, overs notation (.0-.5), and limit', () => {
    const rules = { cricket_overs_per_innings: 20 };
    const detail = cricket.validateScore(
      { innings: [{ team_id: 1, runs: 90, wickets: 3, overs: '12.5' }] },
      rules,
    );
    expect(cricket.summarize(detail)).toEqual({ score_a: 90, score_b: 0 });
    expect(cricket.oversValue('20.0')).toBe(20);
    expect(() =>
      cricket.validateScore({
        innings: [{ team_id: 1, runs: 9, wickets: 11, overs: '1.0' }],
      }),
    ).toThrow();
    expect(() =>
      cricket.validateScore({
        innings: [{ team_id: 1, runs: 9, wickets: 1, overs: '12.6' }],
      }),
    ).toThrow();
    expect(() =>
      cricket.validateScore(
        { innings: [{ team_id: 1, runs: 9, wickets: 1, overs: '20.1' }] },
        rules,
      ),
    ).toThrow();
    expect(() =>
      cricket.validateScore(
        {
          innings: [
            { team_id: 1, runs: 10, wickets: 1, overs: '2.0' },
            { team_id: 1, runs: 12, wickets: 2, overs: '2.0' },
          ],
        },
        rules,
      ),
    ).toThrow();
    expect(() =>
      cricket.validateScore(
        {
          innings: [
            { team_id: 1, runs: 10, wickets: 1, overs: '2.0' },
            { team_id: 2, runs: 12, wickets: 2, overs: '2.0' },
            { team_id: 3, runs: 5, wickets: 0, overs: '1.0' },
          ],
        },
        rules,
      ),
    ).toThrow();
  });

  it('enforces volleyball sets_to_win, win-by-two, deciding set, and no extra sets', () => {
    const bo3 = {
      volleyball_sets_to_win: 2,
      volleyball_points_per_set: 25,
      volleyball_deciding_set_points: 15,
    };
    const detail = volleyball.validateScore(
      {
        sets: [
          { a: 25, b: 23 },
          { a: 24, b: 26 },
          { a: 17, b: 15 },
        ],
      },
      bo3,
    );
    expect(volleyball.summarize(detail, bo3)).toEqual({
      score_a: 2,
      score_b: 1,
    });
    expect(() =>
      volleyball.validateScore(
        {
          sets: [
            { a: 25, b: 24 },
            { a: 1, b: 0 },
          ],
        },
        bo3,
      ),
    ).toThrow();
    expect(() =>
      volleyball.validateScore({ sets: [{ a: 27, b: 20 }] }, bo3),
    ).toThrow();
    expect(() =>
      volleyball.validateScore(
        {
          sets: [
            { a: 25, b: 10 },
            { a: 25, b: 12 },
            { a: 1, b: 0 },
          ],
        },
        bo3,
      ),
    ).toThrow();
    expect(() =>
      volleyball.validateScore(
        {
          sets: [
            { a: 25, b: 22 },
            { a: 25, b: 20 },
            { a: 25, b: 10 },
            { a: 2, b: 0 },
          ],
        },
        { ...bo3, volleyball_sets_to_win: 3 },
      ),
    ).toThrow();
    // Live in-progress final set is allowed
    const live = volleyball.validateScore(
      {
        sets: [
          { a: 25, b: 20 },
          { a: 12, b: 9 },
        ],
      },
      bo3,
    );
    expect(volleyball.summarize(live, bo3)).toEqual({ score_a: 1, score_b: 0 });
  });
});
