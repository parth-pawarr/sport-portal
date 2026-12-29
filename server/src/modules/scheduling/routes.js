const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createSchedulingRouter() {
  const router = express.Router();
  const staff = requireRole('admin', 'coordinator');
  router.post(
    '/tournaments/:id/schedule/preview',
    authenticate,
    staff,
    validate(schema.previewSchema),
    controller.preview,
  );
  router.post(
    '/tournaments/:id/schedule/apply',
    authenticate,
    staff,
    validate(schema.applySchema),
    controller.apply,
  );
  router.patch(
    '/matches/:matchId/schedule',
    authenticate,
    staff,
    validate(schema.patchSchema),
    controller.updateMatch,
  );
  router.delete(
    '/tournaments/:id/schedule',
    authenticate,
    staff,
    validate(schema.clearSchema),
    controller.clear,
  );
  return router;
}

module.exports = { createSchedulingRouter };
