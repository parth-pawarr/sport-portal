const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');
function createMatchesRouter() {
  const router = express.Router();
  router.get(
    '/:matchId',
    authenticate,
    validate(schema.getSchema),
    controller.get,
  );
  router.post(
    '/:matchId/start',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.startSchema),
    controller.start,
  );
  router.patch(
    '/:matchId/score',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.scoreSchema),
    controller.updateScore,
  );
  router.post(
    '/:matchId/abandon',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.abandonSchema),
    controller.abandon,
  );
  router.post(
    '/:matchId/cancel',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.cancelSchema),
    controller.cancel,
  );
  router.post(
    '/:matchId/complete',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.completeSchema),
    controller.complete,
  );
  router.post(
    '/:matchId/walkover',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.walkoverSchema),
    controller.walkover,
  );
  router.patch(
    '/:matchId/correct',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.correctSchema),
    controller.correct,
  );
  return router;
}
module.exports = { createMatchesRouter };
