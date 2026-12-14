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
const { sequelize, User, Sport } = require('../../db/models');

const userIds = new Set();
const sportIds = new Set();
const email = () =>
  `t103-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;
const token = (user) =>
  jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'sports-portal',
    audience: 'sports-portal',
  });
const sportValues = (name, scoring_type = 'football') => ({
  name,
  scoring_type,
  description: 'Test category',
});

async function makeUser(role = 'player') {
  const user = await User.create({
    name: `T103 ${role}`,
    email: email(),
    password_hash: await bcrypt.hash('ValidPass123', 4),
    role,
    status: 'active',
  });
  userIds.add(user.id);
  return user;
}

async function makeSport(name, active = true) {
  const sport = await Sport.create({ ...sportValues(name), active });
  sportIds.add(sport.id);
  return sport;
}

describe('sports and player preference API', () => {
  let app;
  beforeEach(async () => {
    await sequelize.authenticate();
    app = createApp();
  });
  afterEach(async () => {
    if (sportIds.size) await Sport.destroy({ where: { id: [...sportIds] } });
    if (userIds.size) await User.destroy({ where: { id: [...userIds] } });
    userIds.clear();
    sportIds.clear();
  });
  afterAll(async () => sequelize.close());

  it('requires login to list and limits inactive sports to Admin', async () => {
    const active = await makeSport(`T103 Active ${Date.now()}`);
    const inactive = await makeSport(`T103 Inactive ${Date.now()}`, false);
    const player = await makeUser();
    const admin = await makeUser('admin');
    const anonymous = await request(app).get('/api/v1/sports');
    const visible = await request(app)
      .get('/api/v1/sports')
      .set('Authorization', `Bearer ${token(player)}`);
    const denied = await request(app)
      .get('/api/v1/sports?include_inactive=true')
      .set('Authorization', `Bearer ${token(player)}`);
    const all = await request(app)
      .get('/api/v1/sports?include_inactive=true')
      .set('Authorization', `Bearer ${token(admin)}`);
    expect(anonymous.status).toBe(401);
    expect(visible.body.sports.map((row) => row.id)).toContain(active.id);
    expect(visible.body.sports.map((row) => row.id)).not.toContain(inactive.id);
    expect(denied.status).toBe(403);
    expect(all.body.sports.map((row) => row.id)).toContain(inactive.id);
  });

  it('lets Admin create and edit categories, rejects duplicates and invalid scoring types', async () => {
    const admin = await makeUser('admin');
    const headers = { Authorization: `Bearer ${token(admin)}` };
    const values = sportValues(`T103 Custom ${Date.now()}`);
    const created = await request(app)
      .post('/api/v1/sports')
      .set(headers)
      .send(values);
    sportIds.add(created.body.sport.id);
    const duplicate = await request(app)
      .post('/api/v1/sports')
      .set(headers)
      .send(values);
    const invalid = await request(app)
      .post('/api/v1/sports')
      .set(headers)
      .send({
        ...sportValues(`T103 Invalid ${Date.now()}`),
        scoring_type: 'basketball',
      });
    const updated = await request(app)
      .patch(`/api/v1/sports/${created.body.sport.id}`)
      .set(headers)
      .send({ description: 'Updated description' });
    expect(created.status).toBe(201);
    expect(duplicate.status).toBe(409);
    expect(invalid.status).toBe(400);
    expect(updated.body.sport.description).toBe('Updated description');
  });

  it('denies players from creating sports and supports deactivate/reactivate', async () => {
    const player = await makeUser();
    const sport = await makeSport(`T103 Toggle ${Date.now()}`);
    const denied = await request(app)
      .post('/api/v1/sports')
      .set('Authorization', `Bearer ${token(player)}`)
      .send(sportValues('Player category'));
    const headers = {
      Authorization: `Bearer ${token(await makeUser('admin'))}`,
    };
    const off = await request(app)
      .patch(`/api/v1/sports/${sport.id}/active`)
      .set(headers)
      .send({ active: false });
    const hidden = await request(app).get('/api/v1/sports').set(headers);
    const on = await request(app)
      .patch(`/api/v1/sports/${sport.id}/active`)
      .set(headers)
      .send({ active: true });
    expect(denied.status).toBe(403);
    expect(off.body.sport.active).toBe(false);
    expect(hidden.body.sports.map((row) => row.id)).not.toContain(sport.id);
    expect(on.body.sport.active).toBe(true);
  });
});
