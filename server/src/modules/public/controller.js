const service = require('./service');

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

module.exports = {
  getFixtures,
  getTeam,
  getTournament,
  listTournaments,
  listVenues,
};
