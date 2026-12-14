const service = require('./service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const list = asyncRoute(async (req, res) => {
  res.json(await service.list(req.validated.query));
});

const getById = asyncRoute(async (req, res) => {
  res.json({
    team: await service.getById(req.validated.params.id, req.user.role),
  });
});

const create = asyncRoute(async (req, res) => {
  res.status(201).json({ team: await service.create(req.validated.body) });
});

const update = asyncRoute(async (req, res) => {
  res.json({
    team: await service.update(req.validated.params.id, req.validated.body),
  });
});

const remove = asyncRoute(async (req, res) => {
  await service.remove(req.validated.params.id);
  res.status(204).end();
});

const addMember = asyncRoute(async (req, res) => {
  const team = await service.addMember(
    req.validated.params.id,
    req.validated.body.player_id,
  );
  res.status(201).json({ team });
});

const removeMember = asyncRoute(async (req, res) => {
  await service.removeMember(
    req.validated.params.id,
    req.validated.params.playerId,
  );
  res.status(204).end();
});

const setCaptain = asyncRoute(async (req, res) => {
  const team = await service.setCaptain(
    req.validated.params.id,
    req.validated.body.player_id,
  );
  res.json({ team });
});

module.exports = {
  addMember,
  create,
  getById,
  list,
  remove,
  removeMember,
  setCaptain,
  update,
};
