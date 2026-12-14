import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.DB_NAME ??= 'sports_portal';
process.env.DB_USER ??= 'sports_portal';
process.env.DB_PASSWORD ??= 'sports_portal';
process.env.DB_HOST ??= '127.0.0.1';
process.env.DB_PORT ??= '3306';
process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ??= 'true';
const { createApp } = require('../../app');
const { sequelize, User, Player } = require('../../db/models');

const ids = new Set();
const email = () =>
  `t102-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;
const profile = (
  enrollment_no = `EN-${Math.random().toString(16).slice(2)}`,
) => ({
  enrollment_no,
  department: 'Computer Science',
  year: 2,
  phone: '+919876543210',
});
const token = (user) =>
  jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'sports-portal',
    audience: 'sports-portal',
  });

async function makeUser(role = 'player', status = 'active') {
  const user = await User.create({
    name: `Test ${role}`,
    email: email(),
    password_hash: await bcrypt.hash('ValidPass123', 4),
    role,
    status,
  });
  ids.add(user.id);
  return user;
}

describe('players API', () => {
  let app;
  beforeEach(async () => {
    await sequelize.authenticate();
    app = createApp();
  });
  afterEach(async () => {
    if (ids.size) {
      await Player.destroy({ where: { user_id: [...ids] } });
      await User.destroy({ where: { id: [...ids] } });
      ids.clear();
    }
  });
  afterAll(async () => sequelize.close());

  it('creates one profile for the signed-in player and returns contacts only to them', async () => {
    const user = await makeUser();
    const response = await request(app)
      .put('/api/v1/players/me')
      .set('Authorization', `Bearer ${token(user)}`)
      .send(profile());
    expect(response.status).toBe(201);
    expect(response.body.player).toMatchObject({
      user_id: user.id,
      email: user.email,
      phone: '+919876543210',
    });
    expect(await Player.count({ where: { user_id: user.id } })).toBe(1);
  });

  it('updates the signed-in player profile', async () => {
    const user = await makeUser();
    await Player.create({ user_id: user.id, ...profile() });
    const response = await request(app)
      .put('/api/v1/players/me')
      .set('Authorization', `Bearer ${token(user)}`)
      .send({ ...profile('EN-UPDATED'), year: 4 });
    expect(response.status).toBe(200);
    expect(response.body.player).toMatchObject({
      enrollment_no: 'EN-UPDATED',
      year: 4,
    });
  });
  it('GET /me returns a player profile through the real app', async () => {
    const user = await makeUser();
    const stored = await Player.create({ user_id: user.id, ...profile() });
    const response = await request(app)
      .get('/api/v1/players/me')
      .set('Authorization', `Bearer ${token(user)}`);

    expect(response.status).toBe(200);
    expect(response.body.player).toMatchObject({
      id: stored.id,
      user_id: user.id,
    });
  });

  it('GET /me returns a clear 404 when the player has no profile', async () => {
    const user = await makeUser();
    const response = await request(app)
      .get('/api/v1/players/me')
      .set('Authorization', `Bearer ${token(user)}`);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PLAYER_PROFILE_NOT_FOUND');
  });
  it('GET /me requires a token', async () => {
    const response = await request(app).get('/api/v1/players/me');
    expect(response.status).toBe(401);
  });

  it('validates non-numeric profile ids through the real app', async () => {
    const user = await makeUser('admin');
    const response = await request(app)
      .get('/api/v1/players/not-a-number')
      .set('Authorization', `Bearer ${token(user)}`);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.fields).toHaveProperty('params.id');
  });
  it('rejects duplicate enrollment numbers and invalid profile input', async () => {
    const first = await makeUser();
    const second = await makeUser();
    const values = profile('EN-SHARED');
    await Player.create({ user_id: first.id, ...values });
    const duplicate = await request(app)
      .put('/api/v1/players/me')
      .set('Authorization', `Bearer ${token(second)}`)
      .send(values);
    const invalid = await request(app)
      .put('/api/v1/players/me')
      .set('Authorization', `Bearer ${token(second)}`)
      .send({ ...profile(), year: 7, phone: '123' });
    expect(duplicate.status).toBe(409);
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.fields).toHaveProperty('body.year');
  });

  it('requires a token and prevents players from listing or reading other players', async () => {
    const first = await makeUser();
    const second = await makeUser();
    const secondProfile = await Player.create({
      user_id: second.id,
      ...profile(),
    });
    const noToken = await request(app).get('/api/v1/players/me');
    const ownList = await request(app)
      .get('/api/v1/players')
      .set('Authorization', `Bearer ${token(first)}`);
    const other = await request(app)
      .get(`/api/v1/players/${secondProfile.id}`)
      .set('Authorization', `Bearer ${token(first)}`);
    expect(noToken.status).toBe(401);
    expect(ownList.status).toBe(403);
    expect(other.status).toBe(403);
  });
  it('allows Admin search and pagination with private contacts', async () => {
    const admin = await makeUser('admin');
    const one = await makeUser();
    const two = await makeUser();
    await Player.create({ user_id: one.id, ...profile('EN-SEARCH-1') });
    await Player.create({ user_id: two.id, ...profile('EN-SEARCH-2') });
    const response = await request(app)
      .get('/api/v1/players?page=1&limit=1&search=EN-SEARCH')
      .set('Authorization', `Bearer ${token(admin)}`);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ page: 1, limit: 1, total: 2 });
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toHaveProperty('email');
    expect(response.body.items[0]).toHaveProperty('phone');
  });

  it('allows Admin to deactivate a player and prevents inactive login', async () => {
    const admin = await makeUser('admin');
    const player = await makeUser();
    const profileRow = await Player.create({
      user_id: player.id,
      ...profile(),
    });
    const changed = await request(app)
      .patch(`/api/v1/players/${profileRow.id}/status`)
      .set('Authorization', `Bearer ${token(admin)}`)
      .send({ status: 'inactive' });
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: player.email, password: 'ValidPass123' });
    expect(changed.status).toBe(200);
    expect(changed.body.player.status).toBe('inactive');
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
  });
});
