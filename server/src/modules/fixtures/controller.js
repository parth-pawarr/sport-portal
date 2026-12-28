const service = require('./service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const list = asyncRoute(async (req, res) => {
  res.json({ matches: await service.list(req.validated.params.id) });
});

const generate = asyncRoute(async (req, res) => {
  const matches = await service.generate(
    req.validated.params.id,
    req.validated.body,
    req.user.id,
  );
  res.status(201).json({ matches });
});

module.exports = { generate, list };
