import request from 'supertest';
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
const setup = require('../tournaments/testSetup');
const { AuditLog, Match } = require('../../db/models');
const {
  addMatch,
  createScheduleTournament,
  scheduleBody,
} = require('./testHelpers');
const data = require('./data');
const { app, auth } = setup;
const users = new Set();
const makeUser = async (role = 'admin') => {
  const user = await setup.makeUser(role);
  users.add(user.id);
  return user;
};

beforeEach(setup.beforeEachTest);
afterEach(async () => {
  if (users.size) await AuditLog.destroy({ where: { user_id: [...users] } });
  users.clear();
  await setup.afterEachTest();
});
afterAll(setup.afterAllTests);

describe('schedule preview and apply API', () => {
  it('requires login, denies Players, and allows Admin and Coordinator', async () => {
    const admin = await makeUser();
    const coordinator = await makeUser('coordinator');
    const player = await makeUser('player');
    const { tournament, venue } = await createScheduleTournament(admin);
    const url = `/api/v1/tournaments/${tournament.id}/schedule/preview`;
    const body = scheduleBody(venue.id, {
      match_duration_minutes: 45,
      break_minutes_between_matches: 10,
      team_rest_minutes: 30,
    });
    expect((await request(app()).post(url).send(body)).status).toBe(401);
    expect(
      (await request(app()).post(url).set(auth(player)).send(body)).status,
    ).toBe(403);
    const adminPreview = await request(app())
      .post(url)
      .set(auth(admin))
      .send(body);
    const coordinatorPreview = await request(app())
      .post(url)
      .set(auth(coordinator))
      .send(body);
    expect(adminPreview.status).toBe(200);
    expect(coordinatorPreview.status).toBe(200);
  });

  it('validates schedule dates, time windows, and positive overrides', async () => {
    const admin = await makeUser();
    const { tournament, venue } = await createScheduleTournament(admin);
    const response = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/preview`)
      .set(auth(admin))
      .send(
        scheduleBody(venue.id, {
          start_date: '2027-02-30',
          daily_start_time: '25:00',
          team_rest_minutes: 0,
        }),
      );
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('previews without writing and applies inside a transaction with an audit row', async () => {
    const coordinator = await makeUser('coordinator');
    const { tournament, teams, venue } =
      await createScheduleTournament(coordinator);
    const match = await addMatch(tournament.id, 1, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const body = scheduleBody(venue.id, {
      match_duration_minutes: 45,
      break_minutes_between_matches: 10,
      team_rest_minutes: 30,
    });
    const beforeAudit = await AuditLog.count({
      where: { user_id: coordinator.id },
    });
    const preview = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/preview`)
      .set(auth(coordinator))
      .send(body);
    expect(preview.status).toBe(200);
    expect(preview.body.schedule.assignments).toHaveLength(1);
    expect((await Match.findByPk(match.id)).scheduled_at).toBeNull();
    expect(await AuditLog.count({ where: { user_id: coordinator.id } })).toBe(
      beforeAudit,
    );
    const applied = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/apply`)
      .set(auth(coordinator))
      .send(body);
    expect(applied.status).toBe(200);
    const stored = await Match.findByPk(match.id);
    expect(stored.venue_id).toBe(venue.id);
    expect(stored.detail.schedule_settings).toEqual({
      match_duration_minutes: 45,
      break_minutes_between_matches: 10,
      team_rest_minutes: 30,
    });
    const audit = await AuditLog.findOne({
      where: { action: 'schedule.apply', entity_id: tournament.id },
    });
    expect(audit.new_value.assignments).toHaveLength(1);
  });

  it('returns 409 if a conflicting booking appears during apply', async () => {
    const admin = await makeUser();
    const { tournament, teams, venue } = await createScheduleTournament(admin);
    const match = await addMatch(tournament.id, 1, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const spy = vi
      .spyOn(data, 'bookedIntervals')
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          match_id: 900001,
          venue_id: venue.id,
          scheduled_at: '2027-01-10T04:30:00.000Z',
          end_at: '2027-01-10T05:30:00.000Z',
          team_ids: [],
        },
      ]);
    const response = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/apply`)
      .set(auth(admin))
      .send(scheduleBody(venue.id));
    spy.mockRestore();
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('SCHEDULE_CONFLICT');
    expect((await Match.findByPk(match.id)).scheduled_at).toBeNull();
  });

  it('rolls back every match update when audit writing fails', async () => {
    const admin = await makeUser();
    const { tournament, teams, venue } = await createScheduleTournament(admin);
    const match = await addMatch(tournament.id, 1, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const spy = vi
      .spyOn(AuditLog, 'create')
      .mockRejectedValueOnce(new Error('audit unavailable'));
    const response = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/apply`)
      .set(auth(admin))
      .send(scheduleBody(venue.id));
    spy.mockRestore();
    expect(response.status).toBe(500);
    expect((await Match.findByPk(match.id)).scheduled_at).toBeNull();
  });
});
