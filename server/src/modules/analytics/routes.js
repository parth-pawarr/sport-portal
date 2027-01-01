const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createAnalyticsRouter() {
  const router = express.Router();
  router.get(
    '/me',
    authenticate,
    requireRole('player'),
    validate(schema.meSchema),
    controller.getMe,
  );
  router.get(
    '/players/:playerId',
    authenticate,
    validate(schema.playerAnalyticsSchema),
    controller.getPlayer,
  );
  router.get(
    '/tournaments/:tournamentId',
    authenticate,
    validate(schema.tournamentAnalyticsSchema),
    controller.getTournament,
  );
  router.post(
    '/matches/:matchId/stats',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.recordStatsSchema),
    controller.recordStats,
  );
  router.post(
    '/achievements',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.awardAchievementSchema),
    controller.awardAchievement,
  );
  return router;
}

module.exports = { createAnalyticsRouter };
