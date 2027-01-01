import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('../matches/testHelpers');
const { app, auth, makeUser, createMatch } = helpers;

beforeEach(helpers.beforeEachTest);
afterEach(helpers.cleanupMatches);
afterAll(helpers.afterAllTests);

describe('reports API', () => {
  it('generates JSON, PDF, and Excel reports for admin', async () => {
    const admin = await makeUser();
    const { tournament } = await createMatch(admin, 'football');

    const jsonRes = await request(app())
      .get(`/api/v1/reports/matches?format=json&tournament_id=${tournament.id}`)
      .set(auth(admin));
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body.rows).toHaveLength(1);

    const pdfRes = await request(app())
      .get(`/api/v1/reports/tournaments?format=pdf`)
      .set(auth(admin))
      .buffer(true)
      .parse((res, cb) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      });
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers['content-type']).toContain('application/pdf');
    expect(pdfRes.body.subarray(0, 4).toString()).toBe('%PDF');

    const xlsxRes = await request(app())
      .get(`/api/v1/reports/teams?format=xlsx`)
      .set(auth(admin))
      .buffer(true)
      .parse((res, cb) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      });
    expect(xlsxRes.status).toBe(200);
    expect(xlsxRes.headers['content-type']).toContain('spreadsheetml.sheet');
    expect(xlsxRes.body.subarray(0, 2).toString()).toBe('PK');
  });

  it('enforces admin-only access and validates report type', async () => {
    const coordinator = await makeUser('coordinator');
    const admin = await makeUser();
    expect((await request(app()).get('/api/v1/reports/players')).status).toBe(
      401,
    );
    expect(
      (
        await request(app())
          .get('/api/v1/reports/players')
          .set(auth(coordinator))
      ).status,
    ).toBe(403);
    expect(
      (await request(app()).get('/api/v1/reports/invalid').set(auth(admin)))
        .status,
    ).toBe(400);
  });
});
