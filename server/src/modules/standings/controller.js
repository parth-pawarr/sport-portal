const service = require('./service');

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

const list = wrap(async (req, res) =>
  res.json({
    standings: await service.list(req.validated.params.id, req.user),
  }),
);

const recalculate = wrap(async (req, res) =>
  res.json({
    standings: await service.recalculate(req.validated.params.id),
  }),
);

module.exports = { list, recalculate };
