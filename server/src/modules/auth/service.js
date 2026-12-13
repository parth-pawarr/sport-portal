const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { UniqueConstraintError } = require('sequelize');
const { getConfig } = require('../../config/env');
const { User } = require('../../db/models');
const { AppError } = require('../../middleware/AppError');

const rounds = 12;
const tokenSeconds = 8 * 60 * 60;
const credentialsError = () => new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

async function register({ name, email, password }) {
  const existing = await User.unscoped().findOne({ where: { email } });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');

  try {
    const password_hash = await bcrypt.hash(password, rounds);
    const user = await User.create({ name, email, password_hash, role: 'player', status: 'active' });
    return { user: publicUser(user) };
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
    }
    throw error;
  }
}

async function login({ email, password }) {
  const user = await User.unscoped().findOne({ where: { email } });
  if (!user || user.status !== 'active' || !(await bcrypt.compare(password, user.password_hash))) {
    throw credentialsError();
  }

  const token = jwt.sign({ sub: String(user.id) }, getConfig().jwtSecret, {
    expiresIn: tokenSeconds,
    issuer: 'sports-portal',
    audience: 'sports-portal',
  });
  const { exp } = jwt.decode(token);
  return { token, expiresAt: new Date(exp * 1000).toISOString(), user: publicUser(user) };
}

module.exports = { login, publicUser, register, tokenSeconds };
