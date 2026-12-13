import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import bcrypt from 'bcrypt';

process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.DB_NAME ??= 'sports_portal';
process.env.DB_USER ??= 'sports_portal';
process.env.DB_PASSWORD ??= 'sports_portal';
process.env.DB_HOST ??= '127.0.0.1';
process.env.DB_PORT ??= '3306';
process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ??= 'true';
const { createApp } = require('../../app');
const { requireRole } = require('../../middleware/requireRole');
const { sequelize, User } = require('../../db/models');

const createdEmails = new Set();
const freshEmail = () => {
  const email = `t101-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;
  createdEmails.add(email);
  return email;
};

const validPassword = 'StrongPass123';
const baseRegistration = { name: 'Ria Player', password: validPassword };

describe('auth API', () => {
  let app;

  beforeEach(async () => {
    await sequelize.authenticate();
    app = createApp();
  });

  afterEach(async () => {
    if (createdEmails.size) {
      await User.destroy({ where: { email: [...createdEmails] } });
      createdEmails.clear();
    }
  });

  afterAll(async () => sequelize.close());

  it('registers a player and ignores a requested role', async () => {
    const email = freshEmail();
    const response = await request(app).post('/api/v1/auth/register')
      .send({ ...baseRegistration, email, role: 'admin' });
    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('player');
    expect(response.body.user).not.toHaveProperty('password_hash');
    const stored = await User.unscoped().findOne({ where: { email } });
    expect(stored.password_hash).not.toBe(validPassword);
  });

  it('returns validation errors for invalid registration', async () => {
    const response = await request(app).post('/api/v1/auth/register')
      .send({ ...baseRegistration, email: 'bad-email', password: 'short' });
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toHaveProperty('body.email');
  });

  it('rejects duplicate email addresses', async () => {
    const email = freshEmail();
    await User.create({ name: 'Existing Player', email, password_hash: 'hash', role: 'player' });
    const response = await request(app).post('/api/v1/auth/register')
      .send({ ...baseRegistration, email });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_TAKEN');
  });

  it('logs in and returns an eight-hour token without the password hash', async () => {
    const email = freshEmail();
    await User.create({
      name: 'Ria Player', email, password_hash: await bcrypt.hash(validPassword, 4), role: 'player',
    });
    const response = await request(app).post('/api/v1/auth/login').send({
      email,
      password: validPassword,
    });
    expect(response.status).toBe(200);
    expect(response.body.token).toBeTypeOf('string');
    expect(Date.parse(response.body.expiresAt)).toBeGreaterThan(Date.now() + 7.9 * 60 * 60 * 1000);
    expect(response.body.user).not.toHaveProperty('password_hash');
    const me = await request(app).get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${response.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.role).toBe('player');
    expect(me.body.user).not.toHaveProperty('password_hash');
  });

  it('returns 401 when /me has no token', async () => {
    const response = await request(app).get('/api/v1/auth/me');
    expect(response.status).toBe(401);
  });

  it('allows only the configured client origin through CORS', async () => {
    const allowed = await request(app).options('/api/v1/auth/login')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST');
    const blocked = await request(app).options('/api/v1/auth/login')
      .set('Origin', 'https://unexpected.example')
      .set('Access-Control-Request-Method', 'POST');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('denies a player from an admin-only route', () => {
    const next = vi.fn();
    requireRole('admin')({ user: { role: 'player' } }, {}, next);
    expect(next.mock.calls[0][0].status).toBe(403);
  });

  it('uses the same login error for an unknown email and a wrong password', async () => {
    const email = freshEmail();
    const unknown = await request(app).post('/api/v1/auth/login')
      .send({ email: 'missing@example.com', password: 'wrong-password' });
    await User.create({
      name: 'Ria Player', email, password_hash: await bcrypt.hash('correct-password', 4), role: 'player',
    });
    const incorrect = await request(app).post('/api/v1/auth/login')
      .send({ email, password: 'wrong-password' });
    expect(unknown.status).toBe(401);
    expect(incorrect.status).toBe(401);
    expect(unknown.body.error).toEqual(incorrect.body.error);
  });

  it('rate-limits login attempts per client IP', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await request(app).post('/api/v1/auth/login')
        .send({ email: 'missing@example.com', password: 'wrong-password' });
    }
    const limited = await request(app).post('/api/v1/auth/login')
      .send({ email: 'missing@example.com', password: 'wrong-password' });
    expect(limited.status).toBe(429);
    expect(limited.body.error.code).toBe('LOGIN_RATE_LIMITED');
  });
});
