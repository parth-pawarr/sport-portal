const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const schema = require('./schema');

function createCertificatesRouter() {
  const router = express.Router();
  router.get(
    '/',
    authenticate,
    requireRole('admin', 'player'),
    validate(schema.listSchema),
    controller.list,
  );
  router.post(
    '/',
    authenticate,
    requireRole('admin'),
    validate(schema.issueSchema),
    controller.issue,
  );
  router.get(
    '/:id/pdf',
    authenticate,
    requireRole('admin', 'player'),
    validate(schema.downloadSchema),
    controller.download,
  );
  return router;
}

module.exports = { createCertificatesRouter };
