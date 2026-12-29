const service = require('./service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const preview = asyncRoute(async (req, res) => {
  res.json({
    schedule: await service.preview(
      req.validated.params.id,
      req.validated.body,
    ),
  });
});
const apply = asyncRoute(async (req, res) => {
  res.json({
    schedule: await service.apply(
      req.validated.params.id,
      req.validated.body,
      req.user.id,
    ),
  });
});
const updateMatch = asyncRoute(async (req, res) => {
  res.json({
    match: await service.updateMatch(
      req.validated.params.matchId,
      req.validated.body,
      req.user.id,
    ),
  });
});
const clear = asyncRoute(async (req, res) => {
  res.json({
    result: await service.clearTournament(req.validated.params.id, req.user.id),
  });
});

module.exports = { apply, clear, preview, updateMatch };
