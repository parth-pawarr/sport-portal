import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('./testSetup');
const { createTournament } = require('./testHelpers');
const { app, auth, makeUser, makeSport } = setup;
beforeEach(setup.beforeEachTest);
afterEach(setup.afterEachTest);
afterAll(setup.afterAllTests);

describe('tournament defaults and validation API', () => {
  it('creates with proposal defaults for each sport and takes creator from the token', async () => {
    const admin = await makeUser();
    const expected = {
      football: {
        points: { win: 3, draw: 1, loss: 0 },
        tieBreaks: [
          'head_to_head_points',
          'goal_difference',
          'goals_scored',
          'fewer_cards',
          'draw_of_lots',
        ],
        decider: {
          type: 'penalty_shootout',
          kicks_each: 5,
          sudden_death: true,
          extra_time_optional: true,
        },
      },
      cricket: {
        points: { win: 2, draw: 1, loss: 0 },
        tieBreaks: [
          'most_wins',
          'net_run_rate',
          'head_to_head_result',
          'draw_of_lots',
        ],
        decider: { type: 'super_over', balls_each: 6, repeat_until_lead: true },
      },
      volleyball: {
        points: { win: 3, draw: 0, loss: 0, win_3_2: 2, loss_2_3: 1 },
        tieBreaks: [
          'most_wins',
          'set_ratio',
          'rally_point_ratio',
          'head_to_head_result',
          'draw_of_lots',
        ],
        decider: { type: 'not_required' },
      },
      kabaddi: {
        points: { win: 2, draw: 1, loss: 0 },
        tieBreaks: [
          'head_to_head_points',
          'score_difference',
          'points_scored',
          'draw_of_lots',
        ],
        decider: { type: 'raids', raids_each: 5, golden_raid: true },
      },
    };
    for (const [scoringType, rules] of Object.entries(expected)) {
      const sport = await makeSport(scoringType);
      const defaults = await request(app())
        .get(`/api/v1/tournaments/rule-defaults?sportId=${sport.id}`)
        .set(auth(admin));
      const created = await createTournament(admin, sport, { created_by: 999 });
      expect(defaults.status).toBe(200);
      expect(created.status).toBe(201);
      expect(created.body.tournament.created_by).toBe(admin.id);
      expect(created.body.tournament.rules).toMatchObject({
        points: rules.points,
        tie_break_order: rules.tieBreaks,
        walkover_grace_minutes: 15,
        group_size: 5,
        round_robin_legs: 1,
        teams_advancing_per_group: 2,
        match_duration_minutes: 60,
        break_minutes_between_matches: 15,
        team_rest_minutes: 60,
        knockout_tie_decider: rules.decider,
        cricket_overs_per_innings: null,
        kabaddi_match_length_minutes: null,
      });
      if (scoringType === 'volleyball') {
        expect(created.body.tournament.rules).toMatchObject({
          volleyball_sets_to_win: 3,
          volleyball_points_per_set: 25,
          volleyball_deciding_set_points: 15,
        });
      }
      expect(defaults.body.rules).toEqual(created.body.tournament.rules);
    }
  });

  it('filters and paginates tournaments by name, sport, status, and format', async () => {
    const admin = await makeUser();
    const sport = await makeSport();
    await createTournament(admin, sport, { name: 'T106 Search League' });
    await createTournament(admin, sport, { name: 'T106 Search League' });
    const result = await request(app())
      .get(
        `/api/v1/tournaments?search=Search&sport_id=${sport.id}&status=draft&format=round_robin&page=1&limit=1`,
      )
      .set(auth(admin));
    expect(result.status).toBe(200);
    expect(result.body).toMatchObject({ page: 1, limit: 1, total: 2 });
    expect(result.body.items).toHaveLength(1);
  });

  it('rejects invalid dates and malformed sport rules through the app', async () => {
    const admin = await makeUser();
    const sport = await makeSport();
    const invalidDates = await createTournament(admin, sport, {
      start_date: '2027-02-10',
      end_date: '2027-02-09',
    });
    const defaults = await request(app())
      .get(`/api/v1/tournaments/rule-defaults?sportId=${sport.id}`)
      .set(auth(admin));
    const invalidRules = await createTournament(admin, sport, {
      rules: {
        ...defaults.body.rules,
        points: { ...defaults.body.rules.points, win: -1 },
      },
    });
    const noToken = await request(app()).get(
      '/api/v1/tournaments/rule-defaults?sportId=1',
    );
    expect(invalidDates.status).toBe(400);
    expect(invalidDates.body.error.fields['body.end_date']).toBeDefined();
    expect(invalidRules.status).toBe(400);
    expect(invalidRules.body.error.code).toBe('VALIDATION_ERROR');
    expect(noToken.status).toBe(401);
  });
});
