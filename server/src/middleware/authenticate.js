const jwt = require('jsonwebtoken');
const { getConfig } = require('../config/env');
const { User } = require('../db/models');
const { AppError } = require('./AppError');

async function authenticateRequest(req, res, next) {
  const [scheme, token] = (req.get('authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required'));
  }

  try {
    const claims = jwt.verify(token, getConfig().jwtSecret, {
      issuer: 'sports-portal',
      audience: 'sports-portal',
    });
    const user = await User.findByPk(claims.sub);
    if (!user || user.status !== 'active') throw new Error('Invalid account');
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };
    return next();
  } catch {
    return next(new AppError(401, 'UNAUTHORIZED', 'Authentication is required'));
  }
}

function authenticate(req, res, next) {
  authenticateRequest(req, res, next).catch(next);
}

module.exports = { authenticate };
