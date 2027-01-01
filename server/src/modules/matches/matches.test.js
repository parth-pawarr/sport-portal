import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('./testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const { AuditLog } = require('../../db/models');

beforeEach(helpers.beforeEachTest);
afterEach(helpers.cleanupMatches);
afterAll(helpers.afterAllTests);

describe('match lifecycle API', () => {
  it('requires login, allows viewer/player read on published, and denies non-staff writes', async () => {
    const admin = await makeUser();
    const coordinator = await makeUser('coordinator');
    const player = await makeUser('player');
    const viewer = await makeUser('viewer');
    const { match: first } = await createMatch(admin);
    const { match: second } = await createMatch(coordinator);

    expect(
      (await request(app()).get(`/api/v1/matches/${first.id}`)).status,
    ).toBe(401);
    expect(
      (
        await request(app())
          .get(`/api/v1/matches/${first.id}`)
          .set(auth(viewer))
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app())
          .post(`/api/v1/matches/${first.id}/start`)
          .set(auth(player))
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app())
          .post(`/api/v1/matches/${first.id}/start`)
          .set(auth(viewer))
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app())
          .post(`/api/v1/matches/${first.id}/start`)
          .set(auth(admin))
          .send({})
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app())
          .post(`/api/v1/matches/${second.id}/start`)
          .set(auth(coordinator))
          .send({})
      ).status,
    ).toBe(200);
  });

  it('hides draft tournament matches from players and viewers', async () => {
    const admin = await makeUser();
    const player = await makeUser('player');
    const viewer = await makeUser('viewer');
    const { match } = await createMatch(admin, 'football', {
      tournamentStatus: 'draft',
    });

    expect(
      (await request(app()).get(`/api/v1/matches/${match.id}`).set(auth(admin)))
        .status,
    ).toBe(200);
    expect(
      (
        await request(app())
          .get(`/api/v1/matches/${match.id}`)
          .set(auth(player))
      ).status,
    ).toBe(404);
    expect(
      (
        await request(app())
          .get(`/api/v1/matches/${match.id}`)
          .set(auth(viewer))
      ).status,
    ).toBe(404);
  });

  it('starts matches only when both teams are known and the match is not a bye', async () => {
    const admin = await makeUser();
    const { match: bye } = await createMatch(admin, 'football', { bye: true });
    const { match: unknown } = await createMatch(admin, 'football', {
      unknown: true,
    });
    const isBye = await request(app())
      .post(`/api/v1/matches/${bye.id}/start`)
      .set(auth(admin))
      .send({});
    const noTeams = await request(app())
      .post(`/api/v1/matches/${unknown.id}/start`)
      .set(auth(admin))
      .send({});
    expect(isBye.body.error.code).toBe('MATCH_IS_BYE');
    expect(noTeams.body.error.code).toBe('MATCH_TEAMS_UNKNOWN');
  });

  it('returns whitelisted GET match fields and requires reasons to cancel', async () => {
    const admin = await makeUser();
    const { match } = await createMatch(admin);
    const url = `/api/v1/matches/${match.id}`;
    const missing = await request(app())
      .post(`${url}/cancel`)
      .set(auth(admin))
      .send({ reason: ' ' });
    const get = await request(app()).get(url).set(auth(admin));
    expect(missing.status).toBe(400);
    expect(Object.keys(get.body.match).sort()).toEqual(
      [
        'away_team',
        'decided_by',
        'ended_at',
        'group_label',
        'home_team',
        'id',
        'is_bye',
        'match_no',
        'next_match_id',
        'next_slot',
        'result_type',
        'round',
        'scheduled_at',
        'score_a',
        'score_b',
        'score_detail',
        'sport_type',
        'stage',
        'started_at',
        'status',
        'status_reason',
        'tournament_id',
        'venue',
        'version',
        'winner_team_id',
      ].sort(),
    );
    const canceled = await request(app())
      .post(`${url}/cancel`)
      .set(auth(admin))
      .send({ reason: 'Weather closure' });
    const audit = await AuditLog.findOne({
      where: { entity: 'match', entity_id: match.id, action: 'match.cancel' },
    });
    expect(canceled.body.match.status).toBe('cancelled');
    expect(canceled.body.match.status_reason).toBe('Weather closure');
    expect(audit).toBeTruthy();
  });

  it('abandons a live match with a reason and rejects invalid transitions', async () => {
    const admin = await makeUser();
    const { match } = await createMatch(admin);
    const url = `/api/v1/matches/${match.id}`;
    const earlyAbandon = await request(app())
      .post(`${url}/abandon`)
      .set(auth(admin))
      .send({ reason: 'Too early' });
    expect(earlyAbandon.status).toBe(409);
    expect(earlyAbandon.body.error.code).toBe('INVALID_TRANSITION');

    await request(app()).post(`${url}/start`).set(auth(admin)).send({});
    const badReason = await request(app())
      .post(`${url}/abandon`)
      .set(auth(admin))
      .send({ reason: 'no' });
    expect(badReason.status).toBe(400);

    const response = await request(app())
      .post(`${url}/abandon`)
      .set(auth(admin))
      .send({ reason: 'Rain stopped play' });
    const audit = await AuditLog.findOne({
      where: { entity: 'match', entity_id: match.id, action: 'match.abandon' },
    });
    expect(response.body.match.status).toBe('abandoned');
    expect(response.body.match.ended_at).toBeTruthy();
    expect(audit).toBeTruthy();
  });
});
