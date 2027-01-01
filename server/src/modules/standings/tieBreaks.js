const { oversValue } = require('../matches/scoring/cricket');

function oversForInnings(innings, maxOvers) {
  if (!innings) return 0;
  if (innings.wickets >= 10) return maxOvers;
  return oversValue(innings.overs, innings.balls) ?? 0;
}

function rallyPoints(detail) {
  const sets = detail?.sets ?? [];
  return sets.reduce(
    (acc, s) => ({ a: acc.a + (s.a ?? 0), b: acc.b + (s.b ?? 0) }),
    { a: 0, b: 0 },
  );
}

function headToHeadStats(tiedIds, matches, rules) {
  const set = new Set(tiedIds.map(String));
  const map = new Map(
    tiedIds.map((id) => [String(id), { points: 0, wins: 0 }]),
  );
  const pts = rules?.points ?? { win: 2, draw: 1, loss: 0 };
  for (const m of matches) {
    const a = String(m.team_a_id);
    const b = String(m.team_b_id);
    if (!set.has(a) || !set.has(b)) continue;
    if (m.result_type === 'draw') {
      map.get(a).points += pts.draw ?? 1;
      map.get(b).points += pts.draw ?? 1;
    } else if (m.winner_team_id) {
      const w = String(m.winner_team_id);
      if (map.has(w)) {
        map.get(w).wins += 1;
        map.get(w).points += pts.win ?? 2;
      }
    }
  }
  return map;
}

function metricValue(row, rule, h2h) {
  switch (rule) {
    case 'most_wins':
      return row.won;
    case 'head_to_head_points':
      return h2h.get(String(row.team_id))?.points ?? 0;
    case 'head_to_head_result':
      return h2h.get(String(row.team_id))?.wins ?? 0;
    case 'goal_difference':
    case 'score_difference':
      return row.score_for - row.score_against;
    case 'goals_scored':
    case 'points_scored':
      return row.score_for;
    case 'set_ratio':
      return row.score_against === 0
        ? row.score_for > 0
          ? Infinity
          : 0
        : row.score_for / row.score_against;
    case 'rally_point_ratio':
      return row.rally_against === 0
        ? row.rally_for > 0
          ? Infinity
          : 0
        : row.rally_for / row.rally_against;
    case 'net_run_rate': {
      const rf = row.overs_faced > 0 ? row.score_for / row.overs_faced : 0;
      const ra =
        row.overs_bowled > 0 ? row.score_against / row.overs_bowled : 0;
      return rf - ra;
    }
    default:
      return 0;
  }
}

function sortGroup(group, tieBreaks, matches, rules) {
  if (group.length <= 1) return group;
  const h2h = headToHeadStats(
    group.map((r) => r.team_id),
    matches,
    rules,
  );
  return [...group].sort((a, b) => {
    for (const rule of tieBreaks) {
      const diff = metricValue(b, rule, h2h) - metricValue(a, rule, h2h);
      if (diff !== 0) return diff;
    }
    return a.team_id - b.team_id;
  });
}

module.exports = { oversForInnings, rallyPoints, sortGroup };
