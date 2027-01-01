import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('../matches/testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const { AuditLog, Certificate, Player } = require('../../db/models');

beforeEach(helpers.beforeEachTest);
afterEach(async () => {
  await AuditLog.destroy({ where: { entity: 'certificate' } });
  await Certificate.destroy({ where: {} });
  await helpers.cleanupMatches();
});
afterAll(helpers.afterAllTests);

describe('certificates API', () => {
  it('issues a unique numbered certificate, prevents duplicates, and serves a PDF', async () => {
    const admin = await makeUser();
    const playerUser = await makeUser('player');
    const otherPlayerUser = await makeUser('player');
    const player = await Player.create({
      user_id: playerUser.id,
      enrollment_no: `CRT-${Date.now()}`,
      department: 'Computer',
      year: 4,
      phone: '9876543210',
    });
    const { tournament } = await createMatch(admin, 'football');

    const issued = await request(app())
      .post('/api/v1/certificates')
      .set(auth(admin))
      .send({
        player_id: player.id,
        tournament_id: tournament.id,
        type: 'winner',
      });
    expect(issued.status).toBe(201);
    expect(issued.body.certificate.certificate_no).toMatch(
      new RegExp(`^KKW-T${tournament.id}-WINNER-0001$`),
    );

    const dup = await request(app())
      .post('/api/v1/certificates')
      .set(auth(admin))
      .send({
        player_id: player.id,
        tournament_id: tournament.id,
        type: 'winner',
      });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('CERTIFICATE_EXISTS');

    const ownList = await request(app())
      .get('/api/v1/certificates')
      .set(auth(playerUser));
    expect(ownList.status).toBe(200);
    expect(ownList.body.certificates).toHaveLength(1);

    const certId = issued.body.certificate.id;
    const pdf = await request(app())
      .get(`/api/v1/certificates/${certId}/pdf`)
      .set(auth(playerUser))
      .buffer(true)
      .parse((res, cb) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      });
    expect(pdf.status).toBe(200);
    expect(pdf.headers['content-type']).toContain('application/pdf');
    expect(pdf.body.subarray(0, 4).toString()).toBe('%PDF');

    const otherDownload = await request(app())
      .get(`/api/v1/certificates/${certId}/pdf`)
      .set(auth(otherPlayerUser));
    expect(otherDownload.status).toBe(403);
  });

  it('enforces auth, role checks, and Zod validation', async () => {
    const player = await makeUser('player');
    const admin = await makeUser();
    expect((await request(app()).get('/api/v1/certificates')).status).toBe(401);
    expect(
      (
        await request(app())
          .post('/api/v1/certificates')
          .set(auth(player))
          .send({ player_id: 1, tournament_id: 1, type: 'participant' })
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app())
          .post('/api/v1/certificates')
          .set(auth(admin))
          .send({ player_id: 1, tournament_id: 1, type: 'invalid' })
      ).status,
    ).toBe(400);
  });
});
