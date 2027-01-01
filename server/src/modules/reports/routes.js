const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createReportsRouter() {
  const router = express.Router();
  router.get(
    '/:type',
    authenticate,
    requireRole('admin'),
    validate(schema.reportSchema),
    controller.getReport,
  );
  return router;
}

module.exports = { createReportsRouter };
