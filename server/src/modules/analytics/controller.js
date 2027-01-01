const service = require('./service');

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

const recordStats = wrap(async (req, res) =>
  res.status(201).json({
    stat: await service.recordMatchStats(
      req.validated.params.matchId,
      req.validated.body,
      req.user.id,
    ),
  }),
);

const awardAchievement = wrap(async (req, res) =>
  res.status(201).json({
    achievement: await service.awardAchievement(
      req.validated.body,
      req.user.id,
    ),
  }),
);

const getPlayer = wrap(async (req, res) =>
  res.json(await service.getPlayerAnalytics(req.validated.params.playerId)),
);

const getMe = wrap(async (req, res) =>
  res.json(await service.getMyAnalytics(req.user.id)),
);

const getTournament = wrap(async (req, res) =>
  res.json(
    await service.getTournamentAnalytics(req.validated.params.tournamentId),
  ),
);

module.exports = {
  awardAchievement,
  getMe,
  getPlayer,
  getTournament,
  recordStats,
};
