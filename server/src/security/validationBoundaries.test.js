import request from 'supertest';
import jwt from 'jsonwebtoken';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
const { createApp } = require('../app');
const { sequelize, User, Player, Sport } = require('../db/models');
let app; let admin; let player; let sport; let profile; const userIds = [];
const auth = (id) => ({ Authorization: `Bearer ${jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn: '1h', issuer: 'sports-portal', audience: 'sports-portal' })}` });

beforeAll(async () => {
  await sequelize.authenticate(); app = createApp();
  admin = await User.create({ name: 'Validation Admin', email: `validation-admin-${Date.now()}@example.test`, password_hash: 'test-hash', role: 'admin', status: 'active' }); userIds.push(admin.id);
  player = await User.create({ name: 'Validation Player', email: `validation-player-${Date.now()}@example.test`, password_hash: 'test-hash', role: 'player', status: 'active' }); userIds.push(player.id);
  profile = await Player.create({ user_id: player.id, enrollment_no: `VALID-${player.id}`, department: 'Testing', year: 2, phone: '9876543210' });
  sport = await Sport.findOne({ where: { scoring_type: 'football' } });
});
afterAll(async () => { if (profile) await Player.destroy({ where: { id: profile.id } }); if (userIds.length) await User.destroy({ where: { id: userIds } }); await sequelize.close(); });

const playerBody = { enrollment_no: 'VALID-1', department: 'Testing', year: 2, phone: '9876543210' };
const sportBody = { name: 'Validation Sport', scoring_type: 'football' };
const teamBody = { name: 'Validation Team', sport_id: 1 };
const venueBody = { name: 'Validation Venue', type: 'ground' };
const tournamentBody = { name: 'Validation Cup', sport_id: 1, format: 'round_robin', start_date: '2027-08-01', end_date: '2027-08-02' };

describe('create and update route validation boundaries', () => {
  it.each([
    ['registration', 'post', '/api/v1/auth/register', null, { name: 'Valid Name', email: 'valid@example.test', password: 'ValidPass123!' }, [{}, { name: 'a'.repeat(121), email: 'valid@example.test', password: 'ValidPass123!' }, { name: 123, email: 'valid@example.test', password: 'ValidPass123!' }]],
    ['player profile create', 'put', '/api/v1/players/me', 'player', playerBody, [{}, { ...playerBody, enrollment_no: 'x'.repeat(31) }, { ...playerBody, year: 'two' }, { ...playerBody, year: -1 }, { ...playerBody, phone: 123 }]],
    ['player profile update', 'patch', () => `/api/v1/players/${profile.id}`, 'admin', playerBody, [{}, { ...playerBody, enrollment_no: 'x'.repeat(31) }, { ...playerBody, department: 'x'.repeat(101) }, { ...playerBody, year: -1 }]],
    ['sports create', 'post', '/api/v1/sports', 'admin', sportBody, [{}, { ...sportBody, name: 'x'.repeat(101) }, { ...sportBody, name: 42 }, { ...sportBody, scoring_type: 'hockey' }]],
    ['sports update', 'patch', () => `/api/v1/sports/${sport.id}`, 'admin', { description: 'Valid' }, [{}, { name: 'x'.repeat(101) }, { name: 42 }, { scoring_type: 'hockey' }]],
    ['teams create', 'post', '/api/v1/teams', 'admin', () => ({ ...teamBody, sport_id: sport.id }), [{}, { ...teamBody, name: 'x'.repeat(101) }, { ...teamBody, name: 42 }, { ...teamBody, sport_id: -1 }]],
    ['teams update', 'patch', '/api/v1/teams/-1', 'admin', { name: 'Valid' }, [{}, { name: 'x'.repeat(101) }, { name: 42 }]],
    ['venues create', 'post', '/api/v1/venues', 'admin', venueBody, [{}, { ...venueBody, name: 'x'.repeat(101) }, { ...venueBody, name: 42 }, { ...venueBody, type: 'stadium' }]],
    ['venues update', 'patch', '/api/v1/venues/-1', 'admin', { location: 'Valid' }, [{}, { name: 'x'.repeat(101) }, { location: 42 }, { notes: 'x'.repeat(501) }]],
    ['tournaments create', 'post', '/api/v1/tournaments', 'admin', () => ({ ...tournamentBody, sport_id: sport.id }), [{}, { ...tournamentBody, name: 'x'.repeat(151) }, { ...tournamentBody, format: 12 }, { ...tournamentBody, sport_id: -1 }, { ...tournamentBody, start_date: '2027-02-30' }]],
    ['tournaments update', 'patch', '/api/v1/tournaments/-1', 'admin', { name: 'Valid' }, [{}, { name: 'x'.repeat(151) }, { format: 12 }, { start_date: '2027-02-30' }]],
  ])('%s rejects empty, overlong, wrong-type and applicable numeric or date inputs', async (_label, method, path, role, _valid, cases) => {
    for (const body of cases) {
      let call = request(app)[method](typeof path === 'function' ? path() : path);
      if (role) call = call.set(auth(role === 'admin' ? admin.id : player.id));
      const response = await call.send(body);
      expect(response.status, `${method.toUpperCase()} ${path} with ${JSON.stringify(body)}`).toBe(400);
    }
  });
});
