const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createStandingsRouter() {
  const router = express.Router();
  router.get(
    '/:id/standings',
    authenticate,
    validate(schema.getSchema),
    controller.list,
  );
  router.post(
    '/:id/standings/recalculate',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.recalculateSchema),
    controller.recalculate,
  );
  return router;
}

module.exports = { createStandingsRouter };
