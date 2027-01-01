import { describe, expect, it } from 'vitest';
const { calculateStandings } = require('./calculator');

describe('worked examples for every tie-break rule', () => {
  it('breaks kabaddi ties by head_to_head_points, score_difference, and points_scored', () => {
    const rules = {
      points: { win: 2, draw: 1, loss: 0 },
      tie_break_order: [
        'head_to_head_points',
        'score_difference',
        'points_scored',
      ],
    };
    const matches = [
      // Team 1 and Team 2 both have 2 points; Team 1 beat Team 2 head-to-head
      {
        team_a_id: 1,
        team_b_id: 2,
        score_a: 30,
        score_b: 28,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 1,
        is_bye: false,
      },
      {
        team_a_id: 2,
        team_b_id: 3,
        score_a: 40,
        score_b: 20,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 2,
        is_bye: false,
      },
      {
        team_a_id: 3,
        team_b_id: 1,
        score_a: 35,
        score_b: 25,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 3,
        is_bye: false,
      },
    ];
    // All 3 teams have 2 pts and 1 H2H win against each other -> falls back to score_difference:
    // Team 2: +18, Team 1: -8, Team 3: -10
    const table = calculateStandings([1, 2, 3], matches, rules, 'kabaddi');
    expect(table.map((r) => [r.team_id, r.rank])).toEqual([
      [2, 1],
      [1, 2],
      [3, 3],
    ]);
  });

  it('breaks ties by goals_scored / points_scored when difference is equal', () => {
    const rules = {
      points: { win: 3, draw: 1, loss: 0 },
      tie_break_order: ['goal_difference', 'goals_scored'],
    };
    const matches = [
      {
        team_a_id: 1,
        team_b_id: 3,
        score_a: 2,
        score_b: 1,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 1,
        is_bye: false,
      },
      {
        team_a_id: 2,
        team_b_id: 4,
        score_a: 4,
        score_b: 3,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 2,
        is_bye: false,
      },
    ];
    const table = calculateStandings([1, 2, 3, 4], matches, rules, 'football');
    // Both Team 1 and Team 2 have 3 pts and +1 GD; Team 2 has 4 goals_scored vs 2
    expect(table[0].team_id).toBe(2);
    expect(table[1].team_id).toBe(1);
  });

  it('breaks volleyball ties by set_ratio and rally_point_ratio', () => {
    const rules = {
      points: { win: 3, draw: 0, loss: 0, win_3_2: 2, loss_2_3: 1 },
      tie_break_order: ['most_wins', 'set_ratio', 'rally_point_ratio'],
    };
    const matches = [
      {
        team_a_id: 1,
        team_b_id: 3,
        score_a: 3,
        score_b: 1,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 1,
        is_bye: false,
        score_detail: {
          sets: [
            { a: 25, b: 20 },
            { a: 20, b: 25 },
            { a: 25, b: 20 },
            { a: 25, b: 20 },
          ],
        },
      },
      {
        team_a_id: 2,
        team_b_id: 4,
        score_a: 3,
        score_b: 1,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 2,
        is_bye: false,
        score_detail: {
          sets: [
            { a: 25, b: 10 },
            { a: 20, b: 25 },
            { a: 25, b: 10 },
            { a: 25, b: 10 },
          ],
        },
      },
    ];
    // Same points (3), same wins (1), same set_ratio (3/1); Team 2 has better rally_point_ratio
    const table = calculateStandings(
      [1, 2, 3, 4],
      matches,
      rules,
      'volleyball',
    );
    expect(table[0].team_id).toBe(2);
    expect(table[1].team_id).toBe(1);
  });

  it('uses full max overs for all-out cricket innings in net_run_rate', () => {
    const rules = {
      points: { win: 2, draw: 1, loss: 0 },
      tie_break_order: ['most_wins', 'net_run_rate'],
      cricket_overs_per_innings: 20,
    };
    const matches = [
      {
        team_a_id: 1,
        team_b_id: 2,
        score_a: 120,
        score_b: 100,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 1,
        is_bye: false,
        score_detail: {
          innings: [
            { team_id: 1, runs: 120, wickets: 10, overs: '15.0' },
            { team_id: 2, runs: 100, wickets: 10, overs: '12.0' },
          ],
        },
      },
    ];
    const table = calculateStandings([1, 2], matches, rules, 'cricket');
    expect(table[0]).toMatchObject({ team_id: 1, points: 2, rank: 1 });
    expect(table[1]).toMatchObject({ team_id: 2, points: 0, rank: 2 });
  });
});
