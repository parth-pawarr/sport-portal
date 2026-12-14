const service = require('./service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const list = asyncRoute(async (req, res) => {
  res.json(await service.list(req.validated.query, req.user.role));
});
const getById = asyncRoute(async (req, res) => {
  res.json({
    tournament: await service.getById(req.validated.params.id, req.user.role),
  });
});
const ruleDefaults = asyncRoute(async (req, res) => {
  const result = await service.getRuleDefaults(req.validated.query.sportId);
  res.json({ rules: result.rules, scoring_type: result.sport.scoring_type });
});
const create = asyncRoute(async (req, res) => {
  res.status(201).json({
    tournament: await service.create(req.validated.body, req.user.id),
  });
});
const update = asyncRoute(async (req, res) => {
  res.json({
    tournament: await service.update(
      req.validated.params.id,
      req.validated.body,
    ),
  });
});
const remove = asyncRoute(async (req, res) => {
  await service.remove(req.validated.params.id);
  res.status(204).end();
});
const addTeam = asyncRoute(async (req, res) => {
  res.status(201).json({
    tournament: await service.addTeam(
      req.validated.params.id,
      req.validated.body,
    ),
  });
});
const removeTeam = asyncRoute(async (req, res) => {
  await service.removeTeam(
    req.validated.params.id,
    req.validated.params.teamId,
  );
  res.status(204).end();
});
const replaceVenues = asyncRoute(async (req, res) => {
  res.json({
    tournament: await service.replaceVenues(
      req.validated.params.id,
      req.validated.body.venue_ids,
    ),
  });
});
const publish = asyncRoute(async (req, res) => {
  res.json({ tournament: await service.publish(req.validated.params.id) });
});

module.exports = {
  addTeam,
  create,
  getById,
  list,
  publish,
  remove,
  removeTeam,
  replaceVenues,
  ruleDefaults,
  update,
};
