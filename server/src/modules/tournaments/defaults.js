const tieBreaks = {
  football: [
    'head_to_head_points',
    'goal_difference',
    'goals_scored',
    'fewer_cards',
    'draw_of_lots',
  ],
  cricket: ['most_wins', 'net_run_rate', 'head_to_head_result', 'draw_of_lots'],
  volleyball: [
    'most_wins',
    'set_ratio',
    'rally_point_ratio',
    'head_to_head_result',
    'draw_of_lots',
  ],
  kabaddi: [
    'head_to_head_points',
    'score_difference',
    'points_scored',
    'draw_of_lots',
  ],
};

const points = {
  football: { win: 3, draw: 1, loss: 0 },
  cricket: { win: 2, draw: 1, loss: 0 },
  volleyball: { win: 3, draw: 0, loss: 0, win_3_2: 2, loss_2_3: 1 },
  kabaddi: { win: 2, draw: 1, loss: 0 },
};

const deciders = {
  football: {
    type: 'penalty_shootout',
    kicks_each: 5,
    sudden_death: true,
    extra_time_optional: true,
  },
  cricket: { type: 'super_over', balls_each: 6, repeat_until_lead: true },
  volleyball: { type: 'not_required' },
  kabaddi: { type: 'raids', raids_each: 5, golden_raid: true },
};

function getRuleDefaults(scoringType) {
  if (!tieBreaks[scoringType]) return null;
  return {
    points: { ...points[scoringType] },
    tie_break_order: [...tieBreaks[scoringType]],
    walkover_grace_minutes: 15,
    group_size: 5,
    round_robin_legs: 1,
    teams_advancing_per_group: 2,
    match_duration_minutes: 60,
    break_minutes_between_matches: 15,
    team_rest_minutes: 60,
    cricket_overs_per_innings: null,
    volleyball_sets_to_win: scoringType === 'volleyball' ? 3 : null,
    volleyball_points_per_set: scoringType === 'volleyball' ? 25 : null,
    volleyball_deciding_set_points: scoringType === 'volleyball' ? 15 : null,
    kabaddi_match_length_minutes: null,
    knockout_tie_decider: { ...deciders[scoringType] },
  };
}

module.exports = { getRuleDefaults, tieBreaks };
