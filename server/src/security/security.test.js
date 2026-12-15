import request from 'supertest';
import jwt from 'jsonwebtoken';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
const { createApp } = require('../app');
const { sequelize, User } = require('../db/models');

let app; let admin; const created = [];
const tokenFor = (id) => jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn: '1h', issuer: 'sports-portal', audience: 'sports-portal' });
beforeAll(async () => {
  await sequelize.authenticate(); app = createApp();
  admin = await User.create({ name: 'Security Admin', email: `security-${Date.now()}@example.test`, password_hash: 'test-only-hash', role: 'admin', status: 'active' });
  created.push(admin.id);
});
afterAll(async () => { if (created.length) await User.destroy({ where: { id: created } }); await sequelize.close(); });

describe('security checks', () => {
  it('uses Helmet headers and refuses CORS for another origin', async () => {
    const safe = await request(app).get('/health');
    const crossOrigin = await request(app).get('/health').set('Origin', 'https://untrusted.example');
    expect(safe.headers['x-content-type-options']).toBe('nosniff');
    expect(safe.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(crossOrigin.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('keeps SQL injection strings in all search and filter parameters from causing server errors', async () => {
    const injection = "' OR 1=1 --";
    const token = tokenFor(admin.id);
    const cases = [
      ['/api/v1/players', 'search', 200],
      ['/api/v1/teams', 'search', 200], ['/api/v1/teams', 'sport_id', 400],
      ['/api/v1/venues', 'search', 200], ['/api/v1/venues', 'type', 400],
      ['/api/v1/tournaments', 'search', 200], ['/api/v1/tournaments', 'sport_id', 400], ['/api/v1/tournaments', 'status', 400], ['/api/v1/tournaments', 'format', 400],
      ['/api/v1/sports', 'include_inactive', 400],
      ['/api/v1/public/tournaments', 'search', 200], ['/api/v1/public/tournaments', 'sport_id', 400], ['/api/v1/public/tournaments', 'sport', 200], ['/api/v1/public/tournaments', 'status', 400],
    ];
    for (const [endpoint, parameter, expected] of cases) {
      const response = await request(app).get(endpoint).query({ [parameter]: injection }).set('Authorization', `Bearer ${token}`);
      expect(response.status, `${endpoint}?${parameter}`).toBe(expected);
      expect(response.status).not.toBe(500);
    }
  });

  it('ignores the requested account role and never writes passwords or bearer tokens to logs', async () => {
    const password = 'NeverLogThisPassword123!';
    const email = `security-registration-${Date.now()}@example.test`;
    const output = [];
    const originalWrite = process.stdout.write;
    const originalErrorWrite = process.stderr.write;
    const spies = ['log', 'info', 'warn', 'error'].map((method) => vi.spyOn(console, method).mockImplementation((...args) => output.push(args.join(' '))));
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => { output.push(String(chunk)); return true; });
    vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => { output.push(String(chunk)); return true; });
    let token;
    try {
      const registration = await request(app).post('/api/v1/auth/register').send({ name: 'Security Registration', email, password, role: 'admin' });
      created.push(registration.body.user.id);
      const login = await request(app).post('/api/v1/auth/login').send({ email, password });
      token = login.body.token;
      await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
      expect(registration.body.user.role).toBe('player');
      expect(login.status).toBe(200);
    } finally {
      process.stdout.write.mockRestore(); process.stderr.write.mockRestore();
      for (const spy of spies) spy.mockRestore();
      expect(process.stdout.write).toBe(originalWrite);
      expect(process.stderr.write).toBe(originalErrorWrite);
    }
    const logs = output.join('\n');
    expect(logs).not.toContain(password);
    expect(logs).not.toContain(token);
  });
});
