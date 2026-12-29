import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('../tournaments/testSetup');
const { AuditLog, Match } = require('../../db/models');
const {
  addMatch,
  createScheduleTournament,
  scheduleBody,
} = require('./testHelpers');
const { app, auth } = setup;
const users = new Set();
const makeUser = async () => {
  const user = await setup.makeUser('admin');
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

describe('schedule overwrite behavior', () => {
  it('overwrite=false keeps existing venue and time assignments', async () => {
    const admin = await makeUser();
    const { tournament, teams, venue } = await createScheduleTournament(admin);
    const existing = await addMatch(tournament.id, 1, {
      venue_id: venue.id,
      scheduled_at: '2027-01-10T08:00:00.000Z',
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const unscheduled = await addMatch(tournament.id, 2, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const response = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/apply`)
      .set(auth(admin))
      .send(scheduleBody(venue.id));
    expect(response.status).toBe(200);
    expect((await Match.findByPk(existing.id)).scheduled_at.toISOString()).toBe(
      '2027-01-10T08:00:00.000Z',
    );
    expect((await Match.findByPk(unscheduled.id)).scheduled_at).not.toBeNull();
  });

  it('overwrite=true reassigns scheduled matches but preserves live and completed matches', async () => {
    const admin = await makeUser();
    const { tournament, venue } = await createScheduleTournament(admin);
    const otherVenue = await setup.makeVenue();
    const scheduled = await addMatch(tournament.id, 1, {
      venue_id: otherVenue.id,
      scheduled_at: '2027-01-11T08:00:00.000Z',
    });
    const live = await addMatch(tournament.id, 2, {
      status: 'live',
      venue_id: otherVenue.id,
      scheduled_at: '2027-01-10T04:30:00.000Z',
    });
    const completed = await addMatch(tournament.id, 3, {
      status: 'completed',
      venue_id: otherVenue.id,
      scheduled_at: '2027-01-10T06:30:00.000Z',
    });
    const response = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/schedule/apply`)
      .set(auth(admin))
      .send(scheduleBody(venue.id, { overwrite: true }));
    expect(response.status).toBe(200);
    expect((await Match.findByPk(scheduled.id)).venue_id).toBe(venue.id);
    expect((await Match.findByPk(live.id)).scheduled_at.toISOString()).toBe(
      '2027-01-10T04:30:00.000Z',
    );
    expect(
      (await Match.findByPk(completed.id)).scheduled_at.toISOString(),
    ).toBe('2027-01-10T06:30:00.000Z');
  });
});
