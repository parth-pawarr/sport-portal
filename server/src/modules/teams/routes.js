const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const {
  addMemberSchema,
  captainSchema,
  createSchema,
  deleteSchema,
  getSchema,
  listSchema,
  removeMemberSchema,
  updateSchema,
} = require('./schema');

function createTeamsRouter() {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', validate(listSchema), controller.list);
  router.get('/:id', validate(getSchema), controller.getById);
  router.post(
    '/',
    requireRole('admin'),
    validate(createSchema),
    controller.create,
  );
  router.patch(
    '/:id',
    requireRole('admin'),
    validate(updateSchema),
    controller.update,
  );
  router.delete(
    '/:id',
    requireRole('admin'),
    validate(deleteSchema),
    controller.remove,
  );
  router.post(
    '/:id/members',
    requireRole('admin'),
    validate(addMemberSchema),
    controller.addMember,
  );
  router.delete(
    '/:id/members/:playerId',
    requireRole('admin'),
    validate(removeMemberSchema),
    controller.removeMember,
  );
  router.patch(
    '/:id/captain',
    requireRole('admin'),
    validate(captainSchema),
    controller.setCaptain,
  );
  return router;
}

module.exports = { createTeamsRouter };
