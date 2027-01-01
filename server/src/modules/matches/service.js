const { sequelize, Match } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { transition } = require('./stateMachine');
const data = require('./data');

function isStaff(user) {
  return ['admin', 'coordinator'].includes(user?.role);
}

async function get(id, user) {
  const match = await data.find(id);
  if (match.tournament.status === 'draft' && !isStaff(user)) {
    throw new AppError(404, 'MATCH_NOT_FOUND', 'Match not found');
  }
  return data.serialize(match);
}

async function start(id, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await data.find(id, transaction, true);
    if (match.is_bye) {
      throw new AppError(422, 'MATCH_IS_BYE', 'Bye matches cannot be started');
    }
    if (!match.team_a_id || !match.team_b_id) {
      throw new AppError(
        422,
        'MATCH_TEAMS_UNKNOWN',
        'Both match teams must be known',
      );
    }
    const next = transition(match.status, 'start');
    if (!next) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Match cannot be started from its current status',
      );
    }
    const previousStatus = match.status;
    const now = new Date();
    await match.update(
      {
        status: next,
        started_at: now,
        version: match.version + 1,
        updated_by: userId,
      },
      { transaction },
    );
    await data.audit(
      userId,
      'match.start',
      id,
      { status: previousStatus },
      { status: next, started_at: now },
      transaction,
    );
    return data.serialize(await data.find(id, transaction));
  });
}

async function changeStatus(id, action, reason, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await data.find(id, transaction, true);
    const next = transition(match.status, action);
    if (!next) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Match cannot change to this status',
      );
    }
    const oldValue = {
      status: match.status,
      status_reason: match.status_reason,
    };
    const endedAt = action === 'abandon' ? new Date() : null;
    await match.update(
      {
        status: next,
        ended_at: endedAt,
        status_reason: reason,
        version: match.version + 1,
        updated_by: userId,
      },
      { transaction },
    );
    await data.audit(
      userId,
      `match.${action}`,
      id,
      oldValue,
      { status: next, status_reason: reason, ended_at: endedAt },
      transaction,
    );
    return data.serialize(await data.find(id, transaction));
  });
}

function summarizeForMatch(sport, detail, match) {
  const rules = match.tournament.rules ?? {};
  const summary = data.scoring[sport].summarize(detail, rules);
  if (sport !== 'cricket') return summary;
  const teamIds = new Set([String(match.team_a_id), String(match.team_b_id)]);
  if (detail.innings.some((row) => !teamIds.has(String(row.team_id)))) {
    throw new AppError(
      400,
      'INVALID_SCORE',
      'Innings team must belong to this match',
    );
  }
  return {
    score_a: detail.innings
      .filter((row) => String(row.team_id) === String(match.team_a_id))
      .reduce((sum, row) => sum + row.runs, 0),
    score_b: detail.innings
      .filter((row) => String(row.team_id) === String(match.team_b_id))
      .reduce((sum, row) => sum + row.runs, 0),
  };
}

async function updateScore(id, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await data.find(id, transaction, true);
    if (match.status !== 'live') {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Scores can only be updated while a match is live',
      );
    }
    if (Number(match.version) !== body.expected_version) {
      throw new AppError(
        409,
        'VERSION_CONFLICT',
        'Someone else updated this match',
        { current_match: data.serialize(match) },
      );
    }
    const sport = match.tournament.sport.scoring_type;
    let detail;
    try {
      detail = data.scoring[sport].validateScore(
        body.score_detail,
        match.tournament.rules ?? {},
      );
    } catch (error) {
      throw new AppError(400, 'INVALID_SCORE', error.message);
    }
    const summary = summarizeForMatch(sport, detail, match);
    const [affected] = await Match.update(
      {
        score_detail: detail,
        score_a: summary.score_a,
        score_b: summary.score_b,
        version: match.version + 1,
        updated_by: userId,
      },
      {
        where: { id, version: body.expected_version, status: 'live' },
        transaction,
      },
    );
    if (!affected) {
      const current = await data.find(id, transaction);
      throw new AppError(
        409,
        'VERSION_CONFLICT',
        'Someone else updated this match',
        { current_match: data.serialize(current) },
      );
    }
    await data.audit(
      userId,
      'match.score.update',
      id,
      {
        score_detail: match.score_detail,
        score_a: match.score_a,
        score_b: match.score_b,
        version: match.version,
      },
      { score_detail: detail, ...summary, version: match.version + 1 },
      transaction,
    );
    return data.serialize(await data.find(id, transaction));
  });
}

module.exports = { changeStatus, get, start, updateScore };
