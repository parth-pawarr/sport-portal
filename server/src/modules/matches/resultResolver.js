const { AppError } = require('../../middleware/AppError');
const data = require('./data');

const allowedDeciders = {
  football: ['regular', 'penalties'],
  kabaddi: ['regular', 'golden_raid'],
  cricket: ['regular', 'super_over'],
  volleyball: ['regular'],
};

function summarizeScore(sport, rawDetail, match) {
  let detail;
  try {
    detail = data.scoring[sport].validateScore(
      rawDetail,
      match.tournament.rules ?? {},
    );
  } catch (error) {
    throw new AppError(400, 'INVALID_SCORE', error.message);
  }
  const summary = data.scoring[sport].summarize(
    detail,
    match.tournament.rules ?? {},
  );
  if (sport !== 'cricket') return { detail, summary };
  const teamIds = new Set([String(match.team_a_id), String(match.team_b_id)]);
  if (detail.innings.some((row) => !teamIds.has(String(row.team_id)))) {
    throw new AppError(
      400,
      'INVALID_SCORE',
      'Innings team must belong to this match',
    );
  }
  return {
    detail,
    summary: {
      score_a: detail.innings
        .filter((row) => String(row.team_id) === String(match.team_a_id))
        .reduce((sum, row) => sum + row.runs, 0),
      score_b: detail.innings
        .filter((row) => String(row.team_id) === String(match.team_b_id))
        .reduce((sum, row) => sum + row.runs, 0),
    },
  };
}

function resolveResult(match, sport, summary, decidedBy, winnerTeamId) {
  if (!allowedDeciders[sport]?.includes(decidedBy)) {
    throw new AppError(
      400,
      'INVALID_RESULT',
      `Decision method ${decidedBy} is not valid for ${sport}`,
    );
  }
  const { score_a: a, score_b: b } = summary;
  if (sport === 'volleyball') {
    const needed = match.tournament.rules?.volleyball_sets_to_win ?? 3;
    if (Math.max(a, b) < needed) {
      throw new AppError(
        400,
        'INVALID_RESULT',
        'Volleyball match cannot be completed before a team wins the required sets',
      );
    }
    return {
      winner_team_id: a > b ? match.team_a_id : match.team_b_id,
      result_type: 'win',
    };
  }
  if (decidedBy === 'regular') {
    if (a > b) return { winner_team_id: match.team_a_id, result_type: 'win' };
    if (b > a) return { winner_team_id: match.team_b_id, result_type: 'win' };
    if (match.stage === 'knockout') {
      throw new AppError(
        400,
        'INVALID_RESULT',
        'Knockout matches cannot end in a draw; choose a tie-breaker',
      );
    }
    return { winner_team_id: null, result_type: 'draw' };
  }
  if (a !== b) {
    throw new AppError(
      400,
      'INVALID_RESULT',
      'Tie-breaker decisions require tied regular scores',
    );
  }
  const validWinners = new Set([
    String(match.team_a_id),
    String(match.team_b_id),
  ]);
  if (!winnerTeamId || !validWinners.has(String(winnerTeamId))) {
    throw new AppError(
      400,
      'INVALID_RESULT',
      'Select a valid winning team for the tie-breaker',
    );
  }
  return { winner_team_id: Number(winnerTeamId), result_type: 'win' };
}

module.exports = { resolveResult, summarizeScore };
