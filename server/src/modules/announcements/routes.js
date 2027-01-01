const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createAnnouncementsRouter() {
  const router = express.Router();
  router.get(
    '/',
    authenticate,
    validate(schema.listAnnouncementsSchema),
    controller.list,
  );
  router.post(
    '/',
    authenticate,
    requireRole('admin', 'coordinator'),
    validate(schema.createAnnouncementSchema),
    controller.create,
  );
  router.get(
    '/notifications/me',
    authenticate,
    validate(schema.myNotificationsSchema),
    controller.myNotifications,
  );
  router.patch(
    '/notifications/:id/read',
    authenticate,
    validate(schema.markReadSchema),
    controller.markRead,
  );
  router.get(
    '/email-log',
    authenticate,
    requireRole('admin'),
    validate(schema.emailLogSchema),
    controller.emailLog,
  );
  return router;
}

module.exports = { createAnnouncementsRouter };
