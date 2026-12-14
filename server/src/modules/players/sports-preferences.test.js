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
const {
  sequelize,
  User,
  Player,
  PlayerSport,
  Sport,
} = require('../../db/models');

const userIds = new Set();
const playerIds = new Set();
const sportIds = new Set();
const email = () =>
  `t103-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`;
const token = (user) =>
  jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    issuer: 'sports-portal',
    audience: 'sports-portal',
  });

async function makePlayer() {
  const user = await User.create({
    name: 'T103 player',
    email: email(),
    password_hash: await bcrypt.hash('ValidPass123', 4),
    role: 'player',
    status: 'active',
  });
  userIds.add(user.id);
  const player = await Player.create({
    user_id: user.id,
    enrollment_no: `T103-${user.id}`,
    department: 'Computing',
    year: 2,
    phone: '9876543210',
  });
  playerIds.add(player.id);
  return { user, player };
}

async function makeSport(name, active = true) {
  const sport = await Sport.create({
    name,
    scoring_type: 'football',
    description: null,
    active,
  });
  sportIds.add(sport.id);
  return sport;
}

describe('player sport preferences API', () => {
  let app;
  beforeEach(async () => {
    await sequelize.authenticate();
    app = createApp();
  });
  afterEach(async () => {
    if (playerIds.size)
      await PlayerSport.destroy({ where: { player_id: [...playerIds] } });
    if (sportIds.size) await Sport.destroy({ where: { id: [...sportIds] } });
    if (userIds.size) {
      await Player.destroy({ where: { id: [...playerIds] } });
      await User.destroy({ where: { id: [...userIds] } });
    }
    userIds.clear();
    playerIds.clear();
    sportIds.clear();
  });
  afterAll(async () => sequelize.close());

  it('saves and replaces the player preference list', async () => {
    const { user, player } = await makePlayer();
    const first = await makeSport(`T103 Pref A ${Date.now()}`);
    const second = await makeSport(`T103 Pref B ${Date.now()}`);
    const headers = { Authorization: `Bearer ${token(user)}` };
    const saved = await request(app)
      .put('/api/v1/players/me/sports')
      .set(headers)
      .send({ sport_ids: [first.id] });
    const replaced = await request(app)
      .put('/api/v1/players/me/sports')
      .set(headers)
      .send({ sport_ids: [second.id] });
    const read = await request(app)
      .get('/api/v1/players/me/sports')
      .set(headers);
    expect(saved.body.sports.map((row) => row.id)).toEqual([first.id]);
    expect(replaced.body.sports.map((row) => row.id)).toEqual([second.id]);
    expect(read.body.sports.map((row) => row.id)).toEqual([second.id]);
    expect(await PlayerSport.count({ where: { player_id: player.id } })).toBe(
      1,
    );
  });

  it('rejects inactive and unknown sports', async () => {
    const { user } = await makePlayer();
    const inactive = await makeSport(`T103 Inactive Pref ${Date.now()}`, false);
    const headers = { Authorization: `Bearer ${token(user)}` };
    const inactiveResponse = await request(app)
      .put('/api/v1/players/me/sports')
      .set(headers)
      .send({ sport_ids: [inactive.id] });
    const unknownResponse = await request(app)
      .put('/api/v1/players/me/sports')
      .set(headers)
      .send({ sport_ids: [999999999] });
    expect(inactiveResponse.status).toBe(400);
    expect(unknownResponse.status).toBe(400);
    expect(inactiveResponse.body.error.code).toBe('INVALID_SPORT_PREFERENCES');
  });
});
