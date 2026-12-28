const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createFixturesRouter() {
  const router = express.Router();
  router.use(authenticate);
  router.get('/:id/fixtures', validate(schema.listSchema), controller.list);
  router.post(
    '/:id/fixtures/generate',
    requireRole('admin', 'coordinator'),
    validate(schema.generateSchema),
    controller.generate,
  );
  return router;
}

module.exports = { createFixturesRouter };
