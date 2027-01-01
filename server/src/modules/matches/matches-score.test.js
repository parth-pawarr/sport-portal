import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('./testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const { AuditLog } = require('../../db/models');

beforeEach(helpers.beforeEachTest);
afterEach(helpers.cleanupMatches);
afterAll(helpers.afterAllTests);

describe('match score entry API', () => {
  it('updates live scores with optimistic concurrency and audits changes', async () => {
    const admin = await makeUser();
    const { match } = await createMatch(admin);
    const url = `/api/v1/matches/${match.id}`;
    await request(app()).post(`${url}/start`).set(auth(admin)).send({});

    const saves = await Promise.all(
      [1, 2].map((home_points) =>
        request(app())
          .patch(`${url}/score`)
          .set(auth(admin))
          .send({
            score_detail: { home_points, away_points: 0 },
            expected_version: 1,
          }),
      ),
    );
    expect(saves.filter((r) => r.status === 200)).toHaveLength(1);
    const conflict = saves.find(
      (r) => r.body.error?.code === 'VERSION_CONFLICT',
    );
    expect(conflict?.status).toBe(409);
    expect(conflict?.body.error.fields.current_match.version).toBe(2);

    const audit = await AuditLog.findAll({
      where: { entity: 'match', entity_id: match.id },
    });
    expect(audit.map((row) => row.action)).toEqual(
      expect.arrayContaining(['match.start', 'match.score.update']),
    );
  });

  it('rejects score updates outside live and invalid sport score shapes', async () => {
    const admin = await makeUser();
    const { match } = await createMatch(admin);
    const url = `/api/v1/matches/${match.id}`;
    const notLive = await request(app())
      .patch(`${url}/score`)
      .set(auth(admin))
      .send({
        score_detail: { home_points: 1, away_points: 0 },
        expected_version: 0,
      });
    await request(app()).post(`${url}/start`).set(auth(admin)).send({});
    const invalid = await request(app())
      .patch(`${url}/score`)
      .set(auth(admin))
      .send({
        score_detail: { home_points: -1, away_points: 0 },
        expected_version: 1,
      });
    expect(notLive.body.error.code).toBe('INVALID_TRANSITION');
    expect(invalid.body.error.code).toBe('INVALID_SCORE');
  });

  it('validates cricket innings teams, overs (.5), and maps scores to team_a/team_b', async () => {
    const admin = await makeUser();
    const { match, home, away } = await createMatch(admin, 'cricket', {
      rules: { cricket_overs_per_innings: 10 },
    });
    const url = `/api/v1/matches/${match.id}`;
    await request(app()).post(`${url}/start`).set(auth(admin)).send({});

    const foreignTeam = await request(app())
      .patch(`${url}/score`)
      .set(auth(admin))
      .send({
        score_detail: {
          innings: [{ team_id: 999999, runs: 50, wickets: 1, overs: '5.0' }],
        },
        expected_version: 1,
      });
    expect(foreignTeam.status).toBe(400);
    expect(foreignTeam.body.error.code).toBe('INVALID_SCORE');

    // Away bats first, home bats second: score_a must still be home's runs
    const saved = await request(app())
      .patch(`${url}/score`)
      .set(auth(admin))
      .send({
        score_detail: {
          innings: [
            { team_id: away.id, runs: 88, wickets: 6, overs: '10.0' },
            { team_id: home.id, runs: 64, wickets: 3, overs: '7.5' },
          ],
        },
        expected_version: 1,
      });
    expect(saved.status).toBe(200);
    expect(saved.body.match.score_a).toBe(64);
    expect(saved.body.match.score_b).toBe(88);
  });

  it('validates volleyball scores using volleyball_sets_to_win and summarizes sets won', async () => {
    const admin = await makeUser();
    const { match } = await createMatch(admin, 'volleyball', {
      rules: {
        volleyball_sets_to_win: 2,
        volleyball_points_per_set: 25,
        volleyball_deciding_set_points: 15,
      },
    });
    const url = `/api/v1/matches/${match.id}`;
    await request(app()).post(`${url}/start`).set(auth(admin)).send({});
    const saved = await request(app())
      .patch(`${url}/score`)
      .set(auth(admin))
      .send({
        score_detail: {
          sets: [
            { a: 25, b: 19 },
            { a: 14, b: 18 },
          ],
        },
        expected_version: 1,
      });
    expect(saved.status).toBe(200);
    expect(saved.body.match.score_a).toBe(1);
    expect(saved.body.match.score_b).toBe(0);
  });
});
