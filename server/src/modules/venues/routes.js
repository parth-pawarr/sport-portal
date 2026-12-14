const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const {
  createSchema,
  deleteSchema,
  getSchema,
  listSchema,
  updateSchema,
} = require('./schema');

function createVenuesRouter() {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', validate(listSchema), controller.list);
  router.get('/:id', validate(getSchema), controller.getById);
  router.post(
    '/',
    requireRole('admin', 'coordinator'),
    validate(createSchema),
    controller.create,
  );
  router.patch(
    '/:id',
    requireRole('admin', 'coordinator'),
    validate(updateSchema),
    controller.update,
  );
  router.delete(
    '/:id',
    requireRole('admin'),
    validate(deleteSchema),
    controller.remove,
  );
  return router;
}

module.exports = { createVenuesRouter };
