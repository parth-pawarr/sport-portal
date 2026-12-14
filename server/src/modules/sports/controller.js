const service = require('./service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const list = asyncRoute(async (req, res) => {
  const sports = await service.list(req.validated.query, req.user.role);
  res.json({ sports });
});

const create = asyncRoute(async (req, res) => {
  const sport = await service.create(req.validated.body);
  res.status(201).json({ sport });
});

const update = asyncRoute(async (req, res) => {
  const sport = await service.update(
    req.validated.params.id,
    req.validated.body,
  );
  res.json({ sport });
});

const setActive = asyncRoute(async (req, res) => {
  const sport = await service.setActive(
    req.validated.params.id,
    req.validated.body.active,
  );
  res.json({ sport });
});

module.exports = { create, list, setActive, update };
