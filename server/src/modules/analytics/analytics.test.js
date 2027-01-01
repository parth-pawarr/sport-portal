import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('../matches/testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const {
  Achievement,
  AuditLog,
  Player,
  PlayerMatchStat,
} = require('../../db/models');

beforeEach(helpers.beforeEachTest);
afterEach(async () => {
  await AuditLog.destroy({
    where: { entity: ['player_match_stat', 'achievement'] },
  });
  await Achievement.destroy({ where: {} });
  await PlayerMatchStat.destroy({ where: {} });
  await helpers.cleanupMatches();
});
afterAll(helpers.afterAllTests);

describe('analytics API', () => {
  it('records and updates player match stats, aggregates totals, and awards achievements', async () => {
    const admin = await makeUser();
    const playerUser = await makeUser('player');
    const player = await Player.create({
      user_id: playerUser.id,
      enrollment_no: `AN-${Date.now()}`,
      department: 'Computer',
      year: 3,
      phone: '9876543210',
    });
    const { match, tournament } = await createMatch(admin, 'football');
    await request(app())
      .post(`/api/v1/matches/${match.id}/start`)
      .set(auth(admin))
      .send({});

    const created = await request(app())
      .post(`/api/v1/analytics/matches/${match.id}/stats`)
      .set(auth(admin))
      .send({ player_id: player.id, stats: { goals: 2, assists: 1 } });
    expect(created.status).toBe(201);
    expect(created.body.stat.stats).toEqual({ goals: 2, assists: 1 });

    const award = await request(app())
      .post('/api/v1/analytics/achievements')
      .set(auth(admin))
      .send({
        player_id: player.id,
        tournament_id: tournament.id,
        title: 'Golden Boot',
      });
    expect(award.status).toBe(201);
    expect(award.body.achievement.title).toBe('Golden Boot');

    const mine = await request(app())
      .get('/api/v1/analytics/me')
      .set(auth(playerUser));
    expect(mine.status).toBe(200);
    expect(mine.body.totals).toEqual({ goals: 2, assists: 1 });
    expect(mine.body.achievements).toHaveLength(1);

    const tourney = await request(app())
      .get(`/api/v1/analytics/tournaments/${tournament.id}`)
      .set(auth(playerUser));
    expect(tourney.status).toBe(200);
    expect(tourney.body.total_matches).toBe(1);
    expect(tourney.body.achievements).toHaveLength(1);
  });

  it('enforces role checks and rejects stats on scheduled matches', async () => {
    const admin = await makeUser();
    const playerUser = await makeUser('player');
    const player = await Player.create({
      user_id: playerUser.id,
      enrollment_no: `AN2-${Date.now()}`,
      department: 'IT',
      year: 2,
      phone: '9876543211',
    });
    const { match } = await createMatch(admin, 'football');

    const forbidden = await request(app())
      .post(`/api/v1/analytics/matches/${match.id}/stats`)
      .set(auth(playerUser))
      .send({ player_id: player.id, stats: { goals: 1 } });
    expect(forbidden.status).toBe(403);

    const notLive = await request(app())
      .post(`/api/v1/analytics/matches/${match.id}/stats`)
      .set(auth(admin))
      .send({ player_id: player.id, stats: { goals: 1 } });
    expect(notLive.status).toBe(409);
  });
});
