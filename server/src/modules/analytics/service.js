const {
  sequelize,
  Achievement,
  AuditLog,
  Match,
  Player,
  PlayerMatchStat,
  Tournament,
  User,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

async function recordMatchStats(matchId, body, userId) {
  return sequelize.transaction(async (transaction) => {
    const match = await Match.findByPk(matchId, { transaction });
    if (!match) throw new AppError(404, 'MATCH_NOT_FOUND', 'Match not found');
    if (!['live', 'completed'].includes(match.status)) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Stats can only be recorded for live or completed matches',
      );
    }
    const player = await Player.findByPk(body.player_id, { transaction });
    if (!player) {
      throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player not found');
    }
    const existing = await PlayerMatchStat.findOne({
      where: { match_id: matchId, player_id: body.player_id },
      transaction,
    });
    const oldStats = existing ? existing.stats : null;
    const record = existing
      ? await existing.update({ stats: body.stats }, { transaction })
      : await PlayerMatchStat.create(
          { match_id: matchId, player_id: body.player_id, stats: body.stats },
          { transaction },
        );
    await AuditLog.create(
      {
        user_id: userId,
        action: 'analytics.stats.upsert',
        entity: 'player_match_stat',
        entity_id: record.id,
        old_value: oldStats,
        new_value: body.stats,
      },
      { transaction },
    );
    return record.get({ plain: true });
  });
}

async function awardAchievement(body, userId) {
  return sequelize.transaction(async (transaction) => {
    const player = await Player.findByPk(body.player_id, { transaction });
    if (!player) {
      throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player not found');
    }
    const tournament = await Tournament.findByPk(body.tournament_id, {
      transaction,
    });
    if (!tournament) {
      throw new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
    }
    const achievement = await Achievement.create(
      {
        player_id: body.player_id,
        tournament_id: body.tournament_id,
        title: body.title,
        awarded_at: new Date(),
      },
      { transaction },
    );
    await AuditLog.create(
      {
        user_id: userId,
        action: 'analytics.achievement.award',
        entity: 'achievement',
        entity_id: achievement.id,
        old_value: null,
        new_value: {
          player_id: body.player_id,
          tournament_id: body.tournament_id,
          title: body.title,
        },
      },
      { transaction },
    );
    return achievement.get({ plain: true });
  });
}

async function getPlayerAnalytics(playerId) {
  const player = await Player.findByPk(playerId, {
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
  });
  if (!player) throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player not found');
  const statsRows = await PlayerMatchStat.findAll({
    where: { player_id: playerId },
    include: [
      {
        model: Match,
        as: 'match',
        attributes: ['id', 'match_no', 'tournament_id', 'status'],
      },
    ],
    order: [['id', 'DESC']],
  });
  const totals = {};
  for (const row of statsRows) {
    for (const [k, v] of Object.entries(row.stats ?? {})) {
      totals[k] = (totals[k] ?? 0) + Number(v || 0);
    }
  }
  const achievements = await Achievement.findAll({
    where: { player_id: playerId },
    include: [
      { model: Tournament, as: 'tournament', attributes: ['id', 'name'] },
    ],
    order: [['awarded_at', 'DESC']],
  });
  return {
    player: {
      id: player.id,
      name: player.user?.name ?? null,
      department: player.department,
      year: player.year,
    },
    matches_recorded: statsRows.length,
    totals,
    match_stats: statsRows.map((r) => r.get({ plain: true })),
    achievements: achievements.map((a) => a.get({ plain: true })),
  };
}

async function getMyAnalytics(userId) {
  const player = await Player.findOne({ where: { user_id: userId } });
  if (!player) {
    throw new AppError(
      404,
      'PLAYER_PROFILE_NOT_FOUND',
      'Player profile not found',
    );
  }
  return getPlayerAnalytics(player.id);
}

async function getTournamentAnalytics(tournamentId) {
  const tournament = await Tournament.findByPk(tournamentId, {
    attributes: ['id', 'name', 'status'],
  });
  if (!tournament) {
    throw new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
  }
  const matches = await Match.findAll({
    where: { tournament_id: tournamentId },
    attributes: ['id', 'status'],
  });
  const statusCounts = matches.reduce((acc, m) => {
    acc[m.status] = (acc[m.status] ?? 0) + 1;
    return acc;
  }, {});
  const achievements = await Achievement.findAll({
    where: { tournament_id: tournamentId },
    include: [
      {
        model: Player,
        as: 'player',
        attributes: ['id'],
        include: [{ model: User, as: 'user', attributes: ['name'] }],
      },
    ],
    order: [['awarded_at', 'DESC']],
  });
  return {
    tournament: tournament.get({ plain: true }),
    total_matches: matches.length,
    status_counts: statusCounts,
    achievements: achievements.map((a) => a.get({ plain: true })),
  };
}

module.exports = {
  awardAchievement,
  getMyAnalytics,
  getPlayerAnalytics,
  getTournamentAnalytics,
  recordMatchStats,
};
