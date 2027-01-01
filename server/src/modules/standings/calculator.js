const { oversForInnings, rallyPoints, sortGroup } = require('./tieBreaks');

function initRow(teamId) {
  return {
    team_id: Number(teamId),
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    points: 0,
    score_for: 0,
    score_against: 0,
    rally_for: 0,
    rally_against: 0,
    overs_faced: 0,
    overs_bowled: 0,
  };
}

function matchPoints(match, rules, sport) {
  const pts = rules?.points ?? { win: 3, draw: 1, loss: 0 };
  const a = match.score_a ?? 0;
  const b = match.score_b ?? 0;
  if (match.result_type === 'draw') {
    return { a: pts.draw ?? 1, b: pts.draw ?? 1 };
  }
  const aWon = String(match.winner_team_id) === String(match.team_a_id);
  if (sport === 'volleyball' && Math.abs(a - b) === 1 && Math.max(a, b) === 3) {
    const winPts = pts.win_3_2 ?? pts.win ?? 2;
    const lossPts = pts.loss_2_3 ?? pts.loss ?? 1;
    return aWon ? { a: winPts, b: lossPts } : { a: lossPts, b: winPts };
  }
  return aWon
    ? { a: pts.win ?? 3, b: pts.loss ?? 0 }
    : { a: pts.loss ?? 0, b: pts.win ?? 3 };
}

function calculateStandings(teamIds, matches, rules = {}, sport = 'football') {
  const rows = new Map(teamIds.map((id) => [String(id), initRow(id)]));
  const counted = matches.filter(
    (m) =>
      !m.is_bye &&
      ['completed', 'walkover'].includes(m.status) &&
      m.team_a_id &&
      m.team_b_id,
  );
  const maxOvers = rules?.cricket_overs_per_innings ?? 20;

  for (const m of counted) {
    const a = rows.get(String(m.team_a_id));
    const b = rows.get(String(m.team_b_id));
    if (!a || !b) continue;

    a.played += 1;
    b.played += 1;
    const sa = m.score_a ?? 0;
    const sb = m.score_b ?? 0;
    a.score_for += sa;
    a.score_against += sb;
    b.score_for += sb;
    b.score_against += sa;

    if (m.result_type === 'draw') {
      a.drawn += 1;
      b.drawn += 1;
    } else if (String(m.winner_team_id) === String(m.team_a_id)) {
      a.won += 1;
      b.lost += 1;
    } else {
      b.won += 1;
      a.lost += 1;
    }

    const pts = matchPoints(m, rules, sport);
    a.points += pts.a;
    b.points += pts.b;

    if (sport === 'volleyball' && m.score_detail) {
      const rp = rallyPoints(m.score_detail);
      a.rally_for += rp.a;
      a.rally_against += rp.b;
      b.rally_for += rp.b;
      b.rally_against += rp.a;
    }
    if (sport === 'cricket' && m.score_detail?.innings) {
      const innA = m.score_detail.innings.find(
        (i) => String(i.team_id) === String(m.team_a_id),
      );
      const innB = m.score_detail.innings.find(
        (i) => String(i.team_id) === String(m.team_b_id),
      );
      const ovA = oversForInnings(innA, maxOvers);
      const ovB = oversForInnings(innB, maxOvers);
      a.overs_faced += ovA;
      a.overs_bowled += ovB;
      b.overs_faced += ovB;
      b.overs_bowled += ovA;
    }
  }

  const byPoints = [...rows.values()].sort((x, y) => y.points - x.points);
  const tieBreaks = rules?.tie_break_order ?? [];
  const ranked = [];
  let i = 0;
  while (i < byPoints.length) {
    let j = i + 1;
    while (j < byPoints.length && byPoints[j].points === byPoints[i].points) {
      j += 1;
    }
    const sorted = sortGroup(byPoints.slice(i, j), tieBreaks, counted, rules);
    ranked.push(...sorted);
    i = j;
  }

  return ranked.map((r, index) => ({
    team_id: r.team_id,
    played: r.played,
    won: r.won,
    drawn: r.drawn,
    lost: r.lost,
    points: r.points,
    score_for: r.score_for,
    score_against: r.score_against,
    rank: index + 1,
  }));
}

module.exports = { calculateStandings };
