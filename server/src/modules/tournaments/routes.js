const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createTournamentsRouter() {
  const router = express.Router();
  router.use(authenticate);
  router.get(
    '/rule-defaults',
    validate(schema.defaultsSchema),
    controller.ruleDefaults,
  );
  router.get('/', validate(schema.listSchema), controller.list);
  router.get('/:id', validate(schema.getSchema), controller.getById);
  router.post(
    '/',
    requireRole('admin', 'coordinator'),
    validate(schema.createSchema),
    controller.create,
  );
  router.patch(
    '/:id',
    requireRole('admin', 'coordinator'),
    validate(schema.updateSchema),
    controller.update,
  );
  router.delete(
    '/:id',
    requireRole('admin'),
    validate(schema.deleteSchema),
    controller.remove,
  );
  router.post(
    '/:id/teams',
    requireRole('admin', 'coordinator'),
    validate(schema.addTeamSchema),
    controller.addTeam,
  );
  router.delete(
    '/:id/teams/:teamId',
    requireRole('admin', 'coordinator'),
    validate(schema.removeTeamSchema),
    controller.removeTeam,
  );
  router.put(
    '/:id/venues',
    requireRole('admin', 'coordinator'),
    validate(schema.replaceVenuesSchema),
    controller.replaceVenues,
  );
  router.post(
    '/:id/publish',
    requireRole('admin', 'coordinator'),
    validate(schema.publishSchema),
    controller.publish,
  );
  return router;
}

module.exports = { createTournamentsRouter };
