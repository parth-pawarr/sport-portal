const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const {
  activeSchema,
  createSchema,
  listSchema,
  updateSchema,
} = require('./schema');

function createSportsRouter() {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', validate(listSchema), controller.list);
  router.post(
    '/',
    requireRole('admin'),
    validate(createSchema),
    controller.create,
  );
  router.patch(
    '/:id/active',
    requireRole('admin'),
    validate(activeSchema),
    controller.setActive,
  );
  router.patch(
    '/:id',
    requireRole('admin'),
    validate(updateSchema),
    controller.update,
  );
  return router;
}

module.exports = { createSportsRouter };
