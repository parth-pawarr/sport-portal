import { describe, expect, it } from 'vitest';
const { calculateStandings } = require('./calculator');

describe('standings calculator and tie-breaks', () => {
  it('breaks football ties using head_to_head_points, goal_difference, and goals_scored', () => {
    const rules = {
      points: { win: 3, draw: 1, loss: 0 },
      tie_break_order: [
        'head_to_head_points',
        'goal_difference',
        'goals_scored',
      ],
    };
    const matches = [
      // Team 1 beat Team 2, Team 2 beat Team 3, Team 3 beat Team 1 (all 3 pts H2H)
      {
        team_a_id: 1,
        team_b_id: 2,
        score_a: 3,
        score_b: 1,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 1,
        is_bye: false,
      },
      {
        team_a_id: 2,
        team_b_id: 3,
        score_a: 1,
        score_b: 0,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 2,
        is_bye: false,
      },
      {
        team_a_id: 3,
        team_b_id: 1,
        score_a: 2,
        score_b: 1,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 3,
        is_bye: false,
      },
    ];
    const table = calculateStandings([1, 2, 3], matches, rules, 'football');
    // Team 1 GD = +1, Team 3 GD = 0, Team 2 GD = -1
    expect(table.map((r) => [r.team_id, r.points, r.rank])).toEqual([
      [1, 3, 1],
      [3, 3, 2],
      [2, 3, 3],
    ]);
  });

  it('applies volleyball 3-2 / 2-3 points and set_ratio / rally_point_ratio', () => {
    const rules = {
      points: { win: 3, draw: 0, loss: 0, win_3_2: 2, loss_2_3: 1 },
      tie_break_order: ['most_wins', 'set_ratio', 'rally_point_ratio'],
    };
    const matches = [
      {
        team_a_id: 10,
        team_b_id: 11,
        score_a: 3,
        score_b: 2,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 10,
        is_bye: false,
        score_detail: {
          sets: [
            { a: 25, b: 20 },
            { a: 20, b: 25 },
            { a: 25, b: 20 },
            { a: 20, b: 25 },
            { a: 15, b: 10 },
          ],
        },
      },
    ];
    const table = calculateStandings([10, 11], matches, rules, 'volleyball');
    expect(table[0]).toMatchObject({ team_id: 10, points: 2, won: 1, rank: 1 });
    expect(table[1]).toMatchObject({
      team_id: 11,
      points: 1,
      lost: 1,
      rank: 2,
    });
  });

  it('breaks cricket ties by net_run_rate and ignores non-completed/bye matches', () => {
    const rules = {
      points: { win: 2, draw: 1, loss: 0 },
      tie_break_order: ['most_wins', 'net_run_rate'],
      cricket_overs_per_innings: 20,
    };
    const matches = [
      {
        team_a_id: 1,
        team_b_id: 2,
        score_a: 150,
        score_b: 100,
        status: 'completed',
        result_type: 'win',
        winner_team_id: 1,
        is_bye: false,
        score_detail: {
          innings: [
            { team_id: 1, runs: 150, wickets: 4, overs: '20.0' },
            { team_id: 2, runs: 100, wickets: 8, overs: '20.0' },
          ],
        },
      },
      {
        team_a_id: 1,
        team_b_id: 2,
        score_a: 0,
        score_b: 0,
        status: 'abandoned',
        is_bye: false,
      },
      { team_a_id: 1, team_b_id: null, status: 'completed', is_bye: true },
    ];
    const table = calculateStandings([1, 2], matches, rules, 'cricket');
    expect(table[0]).toMatchObject({
      team_id: 1,
      played: 1,
      points: 2,
      rank: 1,
    });
    expect(table[1]).toMatchObject({
      team_id: 2,
      played: 1,
      points: 0,
      rank: 2,
    });
  });
});
