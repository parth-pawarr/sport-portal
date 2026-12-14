const service = require('./service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const list = asyncRoute(async (req, res) => {
  res.json(await service.list(req.validated.query));
});

const getById = asyncRoute(async (req, res) => {
  res.json({ venue: await service.getById(req.validated.params.id) });
});

const create = asyncRoute(async (req, res) => {
  res.status(201).json({ venue: await service.create(req.validated.body) });
});

const update = asyncRoute(async (req, res) => {
  res.json({
    venue: await service.update(req.validated.params.id, req.validated.body),
  });
});

const remove = asyncRoute(async (req, res) => {
  await service.remove(req.validated.params.id);
  res.status(204).end();
});

module.exports = { create, getById, list, remove, update };
