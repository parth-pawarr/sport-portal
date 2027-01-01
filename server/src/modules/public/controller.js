const service = require('./service');
const matchService = require('./matchService');

const route = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const listTournaments = route(async (req, res) =>
  res.json(await service.listTournaments(req.validated.query)),
);
const getTournament = route(async (req, res) =>
  res.json({
    tournament: await service.getTournament(req.validated.params.id),
  }),
);
const getFixtures = route(async (req, res) =>
  res.json({
    matches: await service.getPublicFixtures(req.validated.params.id),
  }),
);
const getTeam = route(async (req, res) =>
  res.json({ team: await service.getTeam(req.validated.params.id) }),
);
const listVenues = route(async (req, res) =>
  res.json(await service.listVenues()),
);
const listLiveMatches = route(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return res.json(await matchService.listLiveMatches());
});
const getMatch = route(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  return res.json({
    match: await matchService.getPublicMatch(req.validated.params.id),
  });
});

module.exports = {
  getFixtures,
  getMatch,
  getTeam,
  getTournament,
  listLiveMatches,
  listTournaments,
  listVenues,
};
