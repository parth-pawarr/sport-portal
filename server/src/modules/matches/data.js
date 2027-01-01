const { AppError } = require('../../middleware/AppError');
const {
  AuditLog,
  Match,
  Team,
  Venue,
  Tournament,
  Sport,
} = require('../../db/models');

const scoring = {
  football: require('./scoring/football'),
  kabaddi: require('./scoring/kabaddi'),
  cricket: require('./scoring/cricket'),
  volleyball: require('./scoring/volleyball'),
};

const attributes = [
  'id',
  'tournament_id',
  'stage',
  'round',
  'group_label',
  'match_no',
  'team_a_id',
  'team_b_id',
  'venue_id',
  'scheduled_at',
  'status',
  'score_a',
  'score_b',
  'score_detail',
  'version',
  'started_at',
  'ended_at',
  'status_reason',
  'is_bye',
  'decided_by',
  'winner_team_id',
  'result_type',
  'next_match_id',
  'next_slot',
];

async function find(id, transaction, lock = false) {
  const match = await Match.findByPk(id, {
    attributes,
    transaction,
    ...(lock ? { lock: transaction.LOCK.UPDATE } : {}),
    include: [
      { model: Team, as: 'teamA', attributes: ['id', 'name'] },
      { model: Team, as: 'teamB', attributes: ['id', 'name'] },
      { model: Venue, as: 'venue', attributes: ['id', 'name'] },
      {
        model: Tournament,
        as: 'tournament',
        attributes: ['rules', 'status'],
        include: [{ model: Sport, as: 'sport', attributes: ['scoring_type'] }],
      },
    ],
  });
  if (!match) throw new AppError(404, 'MATCH_NOT_FOUND', 'Match not found');
  return match;
}

function serialize(match) {
  const row = match.get({ plain: true });
  return {
    id: row.id,
    tournament_id: row.tournament_id,
    stage: row.stage,
    round: row.round,
    group_label: row.group_label,
    match_no: row.match_no,
    home_team: row.teamA,
    away_team: row.teamB,
    venue: row.venue,
    scheduled_at: row.scheduled_at,
    status: row.status,
    score_a: row.score_a,
    score_b: row.score_b,
    score_detail: row.score_detail,
    version: row.version,
    started_at: row.started_at,
    ended_at: row.ended_at,
    status_reason: row.status_reason,
    is_bye: row.is_bye,
    decided_by: row.decided_by,
    winner_team_id: row.winner_team_id,
    result_type: row.result_type,
    next_match_id: row.next_match_id,
    next_slot: row.next_slot,
    sport_type: row.tournament.sport.scoring_type,
  };
}

async function audit(userId, action, matchId, oldValue, newValue, transaction) {
  await AuditLog.create(
    {
      user_id: userId,
      action,
      entity: 'match',
      entity_id: matchId,
      old_value: oldValue,
      new_value: newValue,
    },
    { transaction },
  );
}

module.exports = { attributes, audit, find, scoring, serialize };
