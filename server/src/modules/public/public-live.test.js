import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('../matches/testHelpers');
const { app, makeUser, createMatch } = helpers;

beforeEach(helpers.beforeEachTest);
afterEach(helpers.cleanupMatches);
afterAll(helpers.afterAllTests);

describe('public live match API', () => {
  it('lists live matches without auth, strips private fields, and hides drafts', async () => {
    const admin = await makeUser();
    const { match: live } = await createMatch(admin, 'football');
    await live.update({
      status: 'live',
      started_at: new Date(),
      score_a: 2,
      score_b: 1,
      score_detail: { home_points: 2, away_points: 1 },
      version: 2,
      updated_by: admin.id,
    });
    const { match: draftLive } = await createMatch(admin, 'football', {
      tournamentStatus: 'draft',
    });
    await draftLive.update({ status: 'live', started_at: new Date() });

    const res = await request(app()).get('/api/v1/public/matches/live');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    const found = res.body.items.find((item) => item.id === live.id);
    expect(found).toBeTruthy();
    expect(found.score_a).toBe(2);
    expect(found.score_detail).toEqual({ home_points: 2, away_points: 1 });
    expect(res.body.items.some((item) => item.id === draftLive.id)).toBe(false);

    const text = JSON.stringify(found);
    expect(text).not.toContain('updated_by');
    expect(text).not.toContain('created_by');
    expect(text).not.toContain('password');
    expect(text).not.toContain('email');
  });

  it('returns public match detail with sport score_detail and handles 400/404', async () => {
    const admin = await makeUser();
    const { match } = await createMatch(admin, 'volleyball');
    await match.update({
      status: 'live',
      score_a: 1,
      score_b: 0,
      score_detail: { sets: [{ a: 25, b: 20 }] },
      version: 1,
    });

    const ok = await request(app()).get(`/api/v1/public/matches/${match.id}`);
    expect(ok.status).toBe(200);
    expect(ok.headers['cache-control']).toBe('no-store');
    expect(ok.body.match.sport_type).toBe('volleyball');
    expect(ok.body.match.score_detail).toEqual({ sets: [{ a: 25, b: 20 }] });

    const invalid = await request(app()).get('/api/v1/public/matches/abc');
    expect(invalid.status).toBe(400);

    const missing = await request(app()).get('/api/v1/public/matches/999999');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('PUBLIC_RESOURCE_NOT_FOUND');
  });
});
