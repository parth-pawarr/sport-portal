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
const { sequelize, User, Venue } = require('../../db/models');

const userIds = new Set();
const venueIds = new Set();
const email = () =>
  `t105-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;
const token = (user) =>
  jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'sports-portal',
    audience: 'sports-portal',
  });
const venueValues = (name, type = 'ground') => ({
  name,
  type,
  location: 'North campus',
  notes: 'Test venue',
});

async function makeUser(role = 'player') {
  const user = await User.create({
    name: `T105 ${role}`,
    email: email(),
    password_hash: await bcrypt.hash('ValidPass123', 4),
    role,
    status: 'active',
  });
  userIds.add(user.id);
  return user;
}

async function makeVenue(name, type = 'ground') {
  const venue = await Venue.create(venueValues(name, type));
  venueIds.add(venue.id);
  return venue;
}

describe('venues API', () => {
  let app;
  beforeEach(async () => {
    await sequelize.authenticate();
    app = createApp();
  });
  afterEach(async () => {
    if (venueIds.size) await Venue.destroy({ where: { id: [...venueIds] } });
    if (userIds.size) await User.destroy({ where: { id: [...userIds] } });
    venueIds.clear();
    userIds.clear();
  });
  afterAll(async () => sequelize.close());

  it('requires login and searches, filters, and paginates venues', async () => {
    const user = await makeUser();
    const court = await makeVenue(`T105 North ${Date.now()}`, 'court');
    await makeVenue(`T105 North ${Date.now()} ground`);
    const noToken = await request(app).get('/api/v1/venues');
    const result = await request(app)
      .get('/api/v1/venues?search=T105%20North&type=court&page=1&limit=1')
      .set('Authorization', `Bearer ${token(user)}`);
    const detail = await request(app)
      .get(`/api/v1/venues/${court.id}`)
      .set('Authorization', `Bearer ${token(user)}`);
    expect(noToken.status).toBe(401);
    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({ page: 1, limit: 1, total: 1 });
    expect(result.body.items[0]).toMatchObject({ id: court.id, type: 'court' });
    expect(detail.body.venue.id).toBe(court.id);
  });

  it('creates and updates venues, rejecting duplicate names and invalid types', async () => {
    const coordinator = await makeUser('coordinator');
    const headers = { Authorization: `Bearer ${token(coordinator)}` };
    const values = venueValues(`T105 Hall ${Date.now()}`);
    const created = await request(app)
      .post('/api/v1/venues')
      .set(headers)
      .send(values);
    venueIds.add(created.body.venue.id);
    const duplicate = await request(app)
      .post('/api/v1/venues')
      .set(headers)
      .send(values);
    const invalid = await request(app)
      .post('/api/v1/venues')
      .set(headers)
      .send({ ...venueValues(`T105 Bad ${Date.now()}`), type: 'stadium' });
    const invalidLengths = await request(app)
      .post('/api/v1/venues')
      .set(headers)
      .send({
        name: 'V'.repeat(101),
        type: 'ground',
        location: 'L'.repeat(201),
        notes: 'N'.repeat(501),
      });
    const updated = await request(app)
      .patch(`/api/v1/venues/${created.body.venue.id}`)
      .set(headers)
      .send({ location: 'West campus' });
    const deactivated = await request(app)
      .patch(`/api/v1/venues/${created.body.venue.id}`)
      .set(headers)
      .send({ active: false });
    expect(created.status).toBe(201);
    expect(duplicate.status).toBe(409);
    expect(invalid.status).toBe(400);
    expect(invalidLengths.body.error.fields).toHaveProperty('body.name');
    expect(invalidLengths.body.error.fields).toHaveProperty('body.location');
    expect(invalidLengths.body.error.fields).toHaveProperty('body.notes');
    expect(updated.body.venue.location).toBe('West campus');
    expect(deactivated.body.venue.active).toBe(false);
  });

  it('denies player creation and player or Coordinator deletion', async () => {
    const player = await makeUser();
    const coordinator = await makeUser('coordinator');
    const venue = await makeVenue(`T105 Restricted ${Date.now()}`);
    const playerHeaders = { Authorization: `Bearer ${token(player)}` };
    const coordinatorHeaders = {
      Authorization: `Bearer ${token(coordinator)}`,
    };
    const create = await request(app)
      .post('/api/v1/venues')
      .set(playerHeaders)
      .send(venueValues('Player venue create'));
    const playerDelete = await request(app)
      .delete(`/api/v1/venues/${venue.id}`)
      .set(playerHeaders);
    const coordinatorDelete = await request(app)
      .delete(`/api/v1/venues/${venue.id}`)
      .set(coordinatorHeaders);
    expect(create.status).toBe(403);
    expect(playerDelete.status).toBe(403);
    expect(coordinatorDelete.status).toBe(403);
  });

  it('allows an Admin to delete a venue', async () => {
    const admin = await makeUser('admin');
    const venue = await makeVenue(`T105 Delete ${Date.now()}`);
    const response = await request(app)
      .delete(`/api/v1/venues/${venue.id}`)
      .set('Authorization', `Bearer ${token(admin)}`);
    expect(response.status).toBe(204);
    expect(await Venue.findByPk(venue.id)).toBeNull();
  });
});
