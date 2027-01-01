const service = require('./service');

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res)).catch(next);

const get = wrap(async (req, res) =>
  res.json({
    match: await service.get(req.validated.params.matchId, req.user),
  }),
);

const start = wrap(async (req, res) =>
  res.json({
    match: await service.start(req.validated.params.matchId, req.user.id),
  }),
);

const updateScore = wrap(async (req, res) =>
  res.json({
    match: await service.updateScore(
      req.validated.params.matchId,
      req.validated.body,
      req.user.id,
    ),
  }),
);

const abandon = wrap(async (req, res) =>
  res.json({
    match: await service.changeStatus(
      req.validated.params.matchId,
      'abandon',
      req.validated.body.reason,
      req.user.id,
    ),
  }),
);

const cancel = wrap(async (req, res) =>
  res.json({
    match: await service.changeStatus(
      req.validated.params.matchId,
      'cancel',
      req.validated.body.reason,
      req.user.id,
    ),
  }),
);

module.exports = { abandon, cancel, get, start, updateScore };
