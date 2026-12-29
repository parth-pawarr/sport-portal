import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('../tournaments/testSetup');
const { AuditLog, Match, TournamentVenue } = require('../../db/models');
const { addMatch, createScheduleTournament } = require('./testHelpers');
const { app, auth } = setup;
const users = new Set();
const makeUser = async () => {
  const user = await setup.makeUser('coordinator');
  users.add(user.id);
  return user;
};
const scheduledAt = '2027-01-10T10:00';

beforeEach(setup.beforeEachTest);
afterEach(async () => {
  if (users.size) await AuditLog.destroy({ where: { user_id: [...users] } });
  users.clear();
  await setup.afterEachTest();
});
afterAll(setup.afterAllTests);

describe('manual match scheduling', () => {
  it('updates a scheduled match and writes old and new values to audit_log', async () => {
    const coordinator = await makeUser();
    const { tournament, teams, venue } =
      await createScheduleTournament(coordinator);
    const match = await addMatch(tournament.id, 1, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const response = await request(app())
      .patch(`/api/v1/matches/${match.id}/schedule`)
      .set(auth(coordinator))
      .send({ venue_id: venue.id, scheduled_at: scheduledAt });
    expect(response.status).toBe(200);
    expect(new Date(response.body.match.scheduled_at).toISOString()).toBe(
      '2027-01-10T04:30:00.000Z',
    );
    const audit = await AuditLog.findOne({
      where: { action: 'schedule.match.update', entity_id: match.id },
    });
    expect(audit.old_value).toMatchObject({
      venue_id: null,
      scheduled_at: null,
    });
    expect(audit.new_value.venue_id).toBe(venue.id);
  });

  it('rejects a venue clash with details naming the conflicting match', async () => {
    const coordinator = await makeUser();
    const { tournament, teams, venue } =
      await createScheduleTournament(coordinator);
    const target = await addMatch(tournament.id, 1, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const booked = await addMatch(tournament.id, 2, {
      venue_id: venue.id,
      scheduled_at: '2027-01-10T04:30:00.000Z',
    });
    const response = await request(app())
      .patch(`/api/v1/matches/${target.id}/schedule`)
      .set(auth(coordinator))
      .send({ venue_id: venue.id, scheduled_at: scheduledAt });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('SCHEDULE_CONFLICT');
    expect(response.body.error.fields).toMatchObject({
      conflicting_match_id: booked.id,
      conflict_type: 'venue',
    });
  });

  it('rejects a team rest clash across venue bookings', async () => {
    const coordinator = await makeUser();
    const { tournament, teams, venue } =
      await createScheduleTournament(coordinator);
    const otherVenue = await setup.makeVenue();
    await TournamentVenue.create({
      tournament_id: tournament.id,
      venue_id: otherVenue.id,
    });
    const target = await addMatch(tournament.id, 1, {
      team_a_id: teams[0].id,
      team_b_id: teams[1].id,
    });
    const booked = await addMatch(tournament.id, 2, {
      venue_id: otherVenue.id,
      scheduled_at: '2027-01-10T04:30:00.000Z',
      team_a_id: teams[0].id,
    });
    const response = await request(app())
      .patch(`/api/v1/matches/${target.id}/schedule`)
      .set(auth(coordinator))
      .send({ venue_id: venue.id, scheduled_at: '2027-01-10T11:30' });
    expect(response.status).toBe(409);
    expect(response.body.error.fields).toMatchObject({
      conflicting_match_id: booked.id,
      conflict_type: 'team',
    });
  });

  it('rejects non-tournament and inactive venues and non-scheduled matches', async () => {
    const coordinator = await makeUser();
    const { tournament, venue } = await createScheduleTournament(coordinator);
    const match = await addMatch(tournament.id, 1);
    const outside = await setup.makeVenue();
    const outsideResponse = await request(app())
      .patch(`/api/v1/matches/${match.id}/schedule`)
      .set(auth(coordinator))
      .send({ venue_id: outside.id, scheduled_at: scheduledAt });
    await venue.update({ active: false });
    const inactiveResponse = await request(app())
      .patch(`/api/v1/matches/${match.id}/schedule`)
      .set(auth(coordinator))
      .send({ venue_id: venue.id, scheduled_at: scheduledAt });
    await match.update({ status: 'completed' });
    const completedResponse = await request(app())
      .patch(`/api/v1/matches/${match.id}/schedule`)
      .set(auth(coordinator))
      .send({ venue_id: venue.id, scheduled_at: scheduledAt });
    expect(outsideResponse.body.error.code).toBe('INVALID_VENUES');
    expect(inactiveResponse.body.error.code).toBe('INVALID_VENUES');
    expect(completedResponse.body.error.code).toBe('MATCH_NOT_SCHEDULED');
  });

  it('clears scheduled rows only and audits the count', async () => {
    const coordinator = await makeUser();
    const { tournament, venue } = await createScheduleTournament(coordinator);
    const scheduled = await addMatch(tournament.id, 1, {
      venue_id: venue.id,
      scheduled_at: '2027-01-10T04:30:00.000Z',
    });
    const live = await addMatch(tournament.id, 2, {
      venue_id: venue.id,
      scheduled_at: '2027-01-10T06:30:00.000Z',
      status: 'live',
    });
    const response = await request(app())
      .delete(`/api/v1/tournaments/${tournament.id}/schedule`)
      .set(auth(coordinator));
    expect(response.status).toBe(200);
    expect(response.body.result.cleared).toBe(1);
    expect((await Match.findByPk(scheduled.id)).scheduled_at).toBeNull();
    expect(
      (await Match.findByPk(scheduled.id)).detail.schedule_settings,
    ).toBeUndefined();
    expect((await Match.findByPk(live.id)).scheduled_at).not.toBeNull();
    expect(
      await AuditLog.findOne({
        where: { action: 'schedule.clear', entity_id: tournament.id },
      }),
    ).toBeTruthy();
  });
});
