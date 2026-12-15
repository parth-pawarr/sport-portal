const { AppError } = require('../../middleware/AppError');
const service = require('./service');
const teamService = require('../teams/service');

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res)).catch(next);

const getOwn = asyncRoute(async (req, res) => {
  res.json({ player: await service.getOwn(req.user.id) });
});

const saveOwn = asyncRoute(async (req, res) => {
  const result = await service.saveOwn(req.user.id, req.validated.body);
  res.status(result.created ? 201 : 200).json({ player: result.player });
});

const getOwnSports = asyncRoute(async (req, res) => {
  res.json({ sports: await service.getOwnSports(req.user.id) });
});

const replaceOwnSports = asyncRoute(async (req, res) => {
  const sports = await service.replaceOwnSports(
    req.user.id,
    req.validated.body.sport_ids,
  );
  res.json({ sports });
});

const myTeams = asyncRoute(async (req, res) => {
  res.json({ teams: await teamService.getMyTeams(req.user.id) });
});

const list = asyncRoute(async (req, res) => {
  res.json(await service.list(req.validated.query));
});

const getById = asyncRoute(async (req, res) => {
  const { id } = req.validated.params;
  const profile = await service.getById(id);
  if (
    req.user.role === 'player' &&
    String(profile.user_id) !== String(req.user.id)
  ) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You do not have permission to view this profile',
    );
  }
  res.json({ player: profile });
});

const updateById = asyncRoute(async (req, res) => {
  res.json({
    player: await service.updateById(
      req.validated.params.id,
      req.validated.body,
    ),
  });
});

const setStatus = asyncRoute(async (req, res) => {
  res.json({
    player: await service.setStatus(
      req.validated.params.id,
      req.validated.body.status,
    ),
  });
});

module.exports = {
  getById,
  getOwn,
  getOwnSports,
  myTeams,
  list,
  replaceOwnSports,
  saveOwn,
  setStatus,
  updateById,
};
