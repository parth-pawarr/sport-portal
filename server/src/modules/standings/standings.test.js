import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('../matches/testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const { Standing, TournamentTeam } = require('../../db/models');

beforeEach(helpers.beforeEachTest);
afterEach(helpers.cleanupMatches);
afterAll(helpers.afterAllTests);

describe('standings API and transactional recalculation', () => {
  it('recalculates standings inside match completion and correction transactions', async () => {
    const admin = await makeUser();
    const player = await makeUser('player');
    const { match, home, away, tournament } = await createMatch(
      admin,
      'football',
    );
    await TournamentTeam.bulkCreate([
      {
        tournament_id: tournament.id,
        team_id: home.id,
        sport_id: tournament.sport_id,
      },
      {
        tournament_id: tournament.id,
        team_id: away.id,
        sport_id: tournament.sport_id,
      },
    ]);

    await request(app())
      .post(`/api/v1/matches/${match.id}/start`)
      .set(auth(admin))
      .send({});
    await request(app())
      .post(`/api/v1/matches/${match.id}/complete`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: { home_points: 2, away_points: 0 },
      });

    const res = await request(app())
      .get(`/api/v1/tournaments/${tournament.id}/standings`)
      .set(auth(player));
    expect(res.status).toBe(200);
    expect(res.body.standings).toHaveLength(2);
    expect(res.body.standings[0]).toMatchObject({
      team_id: home.id,
      played: 1,
      won: 1,
      points: 3,
      rank: 1,
    });

    // Correct score so away wins -> standings recalculate automatically
    await request(app())
      .patch(`/api/v1/matches/${match.id}/correct`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: { home_points: 0, away_points: 3 },
        reason: 'Scoreboard reversed',
      });
    const pub = await request(app()).get(
      `/api/v1/public/tournaments/${tournament.id}/standings`,
    );
    expect(pub.status).toBe(200);
    expect(pub.body.standings[0]).toMatchObject({
      team_id: away.id,
      won: 1,
      points: 3,
      rank: 1,
    });
  });

  it('enforces role checks on recalculate and hides draft standings', async () => {
    const admin = await makeUser();
    const player = await makeUser('player');
    const { tournament } = await createMatch(admin, 'football', {
      tournamentStatus: 'draft',
    });

    expect(
      (
        await request(app())
          .post(`/api/v1/tournaments/${tournament.id}/standings/recalculate`)
          .set(auth(player))
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app())
          .get(`/api/v1/tournaments/${tournament.id}/standings`)
          .set(auth(player))
      ).status,
    ).toBe(404);
    const recalc = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/standings/recalculate`)
      .set(auth(admin));
    expect(recalc.status).toBe(200);
    await Standing.destroy({ where: { tournament_id: tournament.id } });
  });
});
