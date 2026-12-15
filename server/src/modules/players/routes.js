const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const {
  idSchema,
  listSchema,
  myTeamsSchema,
  ownProfileSchema,
  ownSportsSchema,
  profileSchema,
  replaceSportsSchema,
  statusSchema,
  updateSchema,
} = require('./schema');

function createPlayersRouter() {
  const router = express.Router();
  router.use(authenticate);
  router.get(
    '/me',
    requireRole('player'),
    validate(ownProfileSchema),
    controller.getOwn,
  );
  router.put(
    '/me',
    requireRole('player'),
    validate(profileSchema),
    controller.saveOwn,
  );
  router.get(
    '/me/teams',
    requireRole('player'),
    validate(myTeamsSchema),
    controller.myTeams,
  );
  router.get(
    '/me/sports',
    requireRole('player'),
    validate(ownSportsSchema),
    controller.getOwnSports,
  );
  router.put(
    '/me/sports',
    requireRole('player'),
    validate(replaceSportsSchema),
    controller.replaceOwnSports,
  );
  router.get(
    '/',
    requireRole('admin', 'coordinator'),
    validate(listSchema),
    controller.list,
  );
  router.get(
    '/:id',
    requireRole('admin', 'coordinator', 'player'),
    validate(idSchema),
    controller.getById,
  );
  router.patch(
    '/:id/status',
    requireRole('admin'),
    validate(statusSchema),
    controller.setStatus,
  );
  router.patch(
    '/:id',
    requireRole('admin'),
    validate(updateSchema),
    controller.updateById,
  );
  return router;
}

module.exports = { createPlayersRouter };
