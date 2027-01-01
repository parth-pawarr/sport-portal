const {
  sequelize,
  Match,
  Sport,
  Standing,
  Team,
  Tournament,
  TournamentTeam,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { calculateStandings } = require('./calculator');

function isStaff(user) {
  return ['admin', 'coordinator'].includes(user?.role);
}

async function recalculate(tournamentId, existingTransaction) {
  const run = async (transaction) => {
    const tournament = await Tournament.findByPk(tournamentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
      include: [{ model: Sport, as: 'sport', attributes: ['scoring_type'] }],
    });
    if (!tournament) {
      throw new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
    }
    const entries = await TournamentTeam.findAll({
      where: { tournament_id: tournamentId },
      attributes: ['team_id'],
      transaction,
    });
    const matches = await Match.findAll({
      where: { tournament_id: tournamentId },
      transaction,
    });
    const computed = calculateStandings(
      entries.map((e) => e.team_id),
      matches.map((m) => m.get({ plain: true })),
      tournament.rules ?? {},
      tournament.sport?.scoring_type ?? 'football',
    );
    await Standing.destroy({
      where: { tournament_id: tournamentId },
      transaction,
    });
    if (computed.length) {
      await Standing.bulkCreate(
        computed.map((row) => ({ ...row, tournament_id: tournamentId })),
        { transaction },
      );
    }
    return list(tournamentId, { role: 'admin' }, transaction);
  };
  return existingTransaction
    ? run(existingTransaction)
    : sequelize.transaction(run);
}

async function list(tournamentId, user, transaction) {
  const tournament = await Tournament.findByPk(tournamentId, {
    attributes: ['id', 'status'],
    transaction,
  });
  if (!tournament || (tournament.status === 'draft' && !isStaff(user))) {
    throw new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
  }
  const rows = await Standing.findAll({
    where: { tournament_id: tournamentId },
    include: [{ model: Team, as: 'team', attributes: ['id', 'name'] }],
    order: [['rank', 'ASC']],
    transaction,
  });
  return rows.map((row) => {
    const plain = row.get({ plain: true });
    return {
      team_id: plain.team_id,
      team_name: plain.team?.name ?? null,
      played: plain.played,
      won: plain.won,
      drawn: plain.drawn,
      lost: plain.lost,
      points: plain.points,
      score_for: plain.score_for,
      score_against: plain.score_against,
      goal_difference: plain.score_for - plain.score_against,
      rank: plain.rank,
    };
  });
}

module.exports = { list, recalculate };
