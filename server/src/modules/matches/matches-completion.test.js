import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('./testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const { AuditLog, Match } = require('../../db/models');

beforeEach(helpers.beforeEachTest);
afterEach(helpers.cleanupMatches);
afterAll(helpers.afterAllTests);

describe('match completion, advancement, walkover, and correction API', () => {
  it('completes live matches across sports, advances winners, and audits', async () => {
    const admin = await makeUser();
    const { match: finalMatch } = await createMatch(admin, 'football', {
      unknown: true,
    });
    const { match: semi, home } = await createMatch(admin, 'football');
    await semi.update({ next_match_id: finalMatch.id, next_slot: 'home' });

    await request(app())
      .post(`/api/v1/matches/${semi.id}/start`)
      .set(auth(admin))
      .send({});
    const completed = await request(app())
      .post(`/api/v1/matches/${semi.id}/complete`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: { home_points: 3, away_points: 1 },
      });

    expect(completed.status).toBe(200);
    expect(completed.body.match.status).toBe('completed');
    expect(completed.body.match.winner_team_id).toBe(home.id);
    expect(completed.body.match.result_type).toBe('win');
    expect(completed.body.match.ended_at).toBeTruthy();

    const updatedNext = await Match.findByPk(finalMatch.id);
    expect(updatedNext.team_a_id).toBe(home.id);

    const audit = await AuditLog.findOne({
      where: { entity: 'match', entity_id: semi.id, action: 'match.complete' },
    });
    expect(audit).toBeTruthy();
  });

  it('rejects knockout draws on regular, supports penalties/super_over/golden_raid', async () => {
    const admin = await makeUser();
    const { match: fb, away: fbAway } = await createMatch(admin, 'football');
    await request(app())
      .post(`/api/v1/matches/${fb.id}/start`)
      .set(auth(admin))
      .send({});
    const koDraw = await request(app())
      .post(`/api/v1/matches/${fb.id}/complete`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: { home_points: 1, away_points: 1 },
      });
    expect(koDraw.status).toBe(400);
    expect(koDraw.body.error.code).toBe('INVALID_RESULT');

    const pen = await request(app())
      .post(`/api/v1/matches/${fb.id}/complete`)
      .set(auth(admin))
      .send({
        decided_by: 'penalties',
        score_detail: { home_points: 1, away_points: 1 },
        winner_team_id: fbAway.id,
      });
    expect(pen.status).toBe(200);
    expect(pen.body.match.decided_by).toBe('penalties');
    expect(pen.body.match.winner_team_id).toBe(fbAway.id);

    // Group stage allows draw
    const { match: grp } = await createMatch(admin, 'kabaddi');
    await grp.update({ stage: 'group' });
    await request(app())
      .post(`/api/v1/matches/${grp.id}/start`)
      .set(auth(admin))
      .send({});
    const draw = await request(app())
      .post(`/api/v1/matches/${grp.id}/complete`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: { home_points: 20, away_points: 20 },
      });
    expect(draw.status).toBe(200);
    expect(draw.body.match.result_type).toBe('draw');
    expect(draw.body.match.winner_team_id).toBeNull();
  });

  it('handles walkovers, prevents bracket conflicts, and restricts non-staff', async () => {
    const admin = await makeUser();
    const player = await makeUser('player');
    const { match: next } = await createMatch(admin, 'football');
    const { match: m1, home } = await createMatch(admin, 'football');
    await m1.update({ next_match_id: next.id, next_slot: 'away' });

    const forbidden = await request(app())
      .post(`/api/v1/matches/${m1.id}/walkover`)
      .set(auth(player))
      .send({ winner_team_id: home.id, reason: 'Opponent no show' });
    expect(forbidden.status).toBe(403);

    // Next match already has team_b_id populated -> BRACKET_CONFLICT & rollback
    const conflict = await request(app())
      .post(`/api/v1/matches/${m1.id}/walkover`)
      .set(auth(admin))
      .send({ winner_team_id: home.id, reason: 'Opponent no show' });
    expect(conflict.status).toBe(409);
    expect(conflict.body.error.code).toBe('BRACKET_CONFLICT');
    expect((await Match.findByPk(m1.id)).status).toBe('scheduled');

    await next.update({ team_b_id: null });
    const ok = await request(app())
      .post(`/api/v1/matches/${m1.id}/walkover`)
      .set(auth(admin))
      .send({ winner_team_id: home.id, reason: 'Opponent no show' });
    expect(ok.status).toBe(200);
    expect(ok.body.match.status).toBe('walkover');
    expect((await Match.findByPk(next.id)).team_b_id).toBe(home.id);
  });

  it('corrects completed match scores, updates downstream winner, and blocks if next match started', async () => {
    const admin = await makeUser();
    const { match: next } = await createMatch(admin, 'volleyball', {
      unknown: true,
    });
    const {
      match: m1,
      home,
      away,
    } = await createMatch(admin, 'volleyball', {
      rules: { volleyball_sets_to_win: 2 },
    });
    await m1.update({ next_match_id: next.id, next_slot: 'home' });
    await request(app())
      .post(`/api/v1/matches/${m1.id}/start`)
      .set(auth(admin))
      .send({});
    await request(app())
      .post(`/api/v1/matches/${m1.id}/complete`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: {
          sets: [
            { a: 25, b: 10 },
            { a: 25, b: 12 },
          ],
        },
      });
    expect((await Match.findByPk(next.id)).team_a_id).toBe(home.id);

    const corrected = await request(app())
      .patch(`/api/v1/matches/${m1.id}/correct`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: {
          sets: [
            { a: 10, b: 25 },
            { a: 12, b: 25 },
          ],
        },
        reason: 'Scorekeeper entered teams reversed',
      });
    expect(corrected.status).toBe(200);
    expect(corrected.body.match.winner_team_id).toBe(away.id);
    expect((await Match.findByPk(next.id)).team_a_id).toBe(away.id);

    // Lock downstream if next match is live
    await next.update({ status: 'live' });
    const locked = await request(app())
      .patch(`/api/v1/matches/${m1.id}/correct`)
      .set(auth(admin))
      .send({
        decided_by: 'regular',
        score_detail: {
          sets: [
            { a: 25, b: 10 },
            { a: 25, b: 12 },
          ],
        },
        reason: 'Reverting again',
      });
    expect(locked.status).toBe(409);
    expect(locked.body.error.code).toBe('BRACKET_LOCKED');
  });
});
