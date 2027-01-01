const { sequelize } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { transition } = require('./stateMachine');
const { advanceWinner, updateDownstreamWinner } = require('./advancement');
const { resolveResult, summarizeScore } = require('./resultResolver');
const standingsService = require('../standings/service');
const data = require('./data');

async function complete(id, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await data.find(id, transaction, true);
    const next = transition(match.status, 'complete');
    if (!next) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Only live matches can be completed',
      );
    }
    const sport = match.tournament.sport.scoring_type;
    const rawDetail = body.score_detail ?? match.score_detail;
    if (!rawDetail) {
      throw new AppError(
        400,
        'INVALID_SCORE',
        'Score details are required to complete a match',
      );
    }
    const { detail, summary } = summarizeScore(sport, rawDetail, match);
    const result = resolveResult(
      match,
      sport,
      summary,
      body.decided_by,
      body.winner_team_id,
    );
    const now = new Date();
    const oldValue = {
      status: match.status,
      score_a: match.score_a,
      score_b: match.score_b,
      winner_team_id: match.winner_team_id,
    };
    await match.update(
      {
        status: next,
        ended_at: now,
        score_detail: detail,
        score_a: summary.score_a,
        score_b: summary.score_b,
        decided_by: body.decided_by,
        winner_team_id: result.winner_team_id,
        result_type: result.result_type,
        version: match.version + 1,
        updated_by: userId,
      },
      { transaction },
    );
    await advanceWinner(match, result.winner_team_id, transaction);
    await standingsService.recalculate(match.tournament_id, transaction);
    await data.audit(
      userId,
      'match.complete',
      id,
      oldValue,
      {
        status: next,
        ...summary,
        decided_by: body.decided_by,
        ...result,
      },
      transaction,
    );
    return data.serialize(await data.find(id, transaction));
  });
}

async function walkover(id, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await data.find(id, transaction, true);
    if (match.is_bye) {
      throw new AppError(422, 'MATCH_IS_BYE', 'Bye matches cannot be walkover');
    }
    const next = transition(match.status, 'walkover');
    if (!next) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Walkover is only allowed for scheduled or live matches',
      );
    }
    const valid = [String(match.team_a_id), String(match.team_b_id)];
    if (!valid.includes(String(body.winner_team_id))) {
      throw new AppError(
        400,
        'INVALID_RESULT',
        'Walkover winner must be one of the match teams',
      );
    }
    const now = new Date();
    const oldValue = {
      status: match.status,
      winner_team_id: match.winner_team_id,
    };
    await match.update(
      {
        status: next,
        ended_at: now,
        decided_by: 'walkover',
        result_type: 'walkover',
        winner_team_id: body.winner_team_id,
        status_reason: body.reason,
        version: match.version + 1,
        updated_by: userId,
      },
      { transaction },
    );
    await advanceWinner(match, body.winner_team_id, transaction);
    await standingsService.recalculate(match.tournament_id, transaction);
    await data.audit(
      userId,
      'match.walkover',
      id,
      oldValue,
      {
        status: next,
        winner_team_id: body.winner_team_id,
        status_reason: body.reason,
      },
      transaction,
    );
    return data.serialize(await data.find(id, transaction));
  });
}

async function correct(id, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await data.find(id, transaction, true);
    if (match.status !== 'completed') {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Only completed matches can be corrected',
      );
    }
    const sport = match.tournament.sport.scoring_type;
    const { detail, summary } = summarizeScore(sport, body.score_detail, match);
    const result = resolveResult(
      match,
      sport,
      summary,
      body.decided_by,
      body.winner_team_id,
    );
    const oldValue = {
      score_a: match.score_a,
      score_b: match.score_b,
      score_detail: match.score_detail,
      decided_by: match.decided_by,
      winner_team_id: match.winner_team_id,
      result_type: match.result_type,
    };
    await updateDownstreamWinner(
      match,
      match.winner_team_id,
      result.winner_team_id,
      transaction,
    );
    await match.update(
      {
        score_detail: detail,
        score_a: summary.score_a,
        score_b: summary.score_b,
        decided_by: body.decided_by,
        winner_team_id: result.winner_team_id,
        result_type: result.result_type,
        status_reason: body.reason,
        version: match.version + 1,
        updated_by: userId,
      },
      { transaction },
    );
    await standingsService.recalculate(match.tournament_id, transaction);
    await data.audit(
      userId,
      'match.correct',
      id,
      oldValue,
      {
        ...summary,
        score_detail: detail,
        decided_by: body.decided_by,
        ...result,
        reason: body.reason,
      },
      transaction,
    );
    return data.serialize(await data.find(id, transaction));
  });
}

module.exports = { complete, correct, walkover };
