const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { authenticate } = require('../../middleware/authenticate');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const controller = require('./controller');
const { loginSchema, registerSchema } = require('./schema');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({
    error: {
      code: 'LOGIN_RATE_LIMITED',
      message: 'Too many login attempts. Try again later.',
      fields: {},
    },
  }),
});

function createAuthRouter() {
  const router = express.Router();
  router.post('/register', validate(registerSchema), controller.register);
  router.post('/login', loginLimiter, validate(loginSchema), controller.login);
  router.get(
    '/me',
    authenticate,
    requireRole('admin', 'coordinator', 'player', 'viewer'),
    controller.me,
  );
  return router;
}

module.exports = { createAuthRouter };
