import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('../tournaments/testSetup');
const { app, auth, makeUser, makeSport, makeTeam, makeVenue } = setup;
const { TournamentTeam, Match, AuditLog } = require('../../db/models');

beforeEach(setup.beforeEachTest);
afterEach(async () => {
  const ids = [...setup.tournamentIds];
  if (ids.length) {
    await Match.destroy({ where: { tournament_id: ids } });
    await AuditLog.destroy({ where: { entity_id: ids } });
  }
  await setup.afterEachTest();
});
afterAll(setup.afterAllTests);

async function fixtureTournament(user, teamCount = 4, format = 'knockout') {
  const sport = await makeSport();
  const response = await request(app())
    .post('/api/v1/tournaments')
    .set(auth(user))
    .send({
      name: `T201 ${Date.now()} ${Math.random()}`,
      sport_id: sport.id,
      format,
      start_date: '2027-01-10',
      end_date: '2027-01-12',
    });
  const tournament = response.body.tournament;
  setup.tournamentIds.add(tournament.id);
  const teams = [];
  for (let i = 0; i < teamCount; i++) teams.push(await makeTeam(sport.id));
  for (let i = 0; i < teams.length; i++) {
    await TournamentTeam.create({
      tournament_id: tournament.id,
      team_id: teams[i].id,
      sport_id: sport.id,
      seed: i + 1,
    });
  }
  return { tournament, teams };
}

describe('fixtures API', () => {
  it('registers the authenticated fixture list and generation routes', async () => {
    const admin = await makeUser();
    const { tournament } = await fixtureTournament(admin);
    const headers = auth(admin);
    const listed = await request(app())
      .get(`/api/v1/tournaments/${tournament.id}/fixtures`)
      .set(headers);
    const generated = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/fixtures/generate`)
      .set(headers)
      .send({});
    expect(listed.status).toBe(200);
    expect(generated.status).toBe(201);
  });

  it('returns generated matches and rejects a duplicate request', async () => {
    const coordinator = await makeUser('coordinator');
    const { tournament } = await fixtureTournament(coordinator);
    const generated = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/fixtures/generate`)
      .set(auth(coordinator))
      .send({ seed: 7 });
    const duplicate = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/fixtures/generate`)
      .set(auth(coordinator))
      .send({});
    expect(generated.status).toBe(201);
    expect(generated.body.matches.length).toBeGreaterThan(0);
    expect(duplicate.body.error.code).toBe('FIXTURES_EXIST');
  });

  it('writes audit metadata after fixture generation', async () => {
    const coordinator = await makeUser('coordinator');
    const { tournament } = await fixtureTournament(coordinator);
    const response = await request(app())
      .post(`/api/v1/tournaments/${tournament.id}/fixtures/generate`)
      .set(auth(coordinator))
      .send({ seed: 17 });
    const audit = await AuditLog.findOne({
      where: { action: 'fixtures.generate', entity_id: tournament.id },
    });
    expect(response.status).toBe(201);
    expect(audit).toMatchObject({
      user_id: coordinator.id,
      entity: 'tournament',
      new_value: expect.objectContaining({
        seed: 17,
        count: response.body.matches.length,
      }),
    });
  });

  it('returns the same fixtures for the same seed', async () => {
    const admin = await makeUser();
    const { tournament } = await fixtureTournament(admin);
    const url = `/api/v1/tournaments/${tournament.id}/fixtures/generate`;
    const first = await request(app())
      .post(url)
      .set(auth(admin))
      .send({ seed: 42 });
    const second = await request(app())
      .post(url)
      .set(auth(admin))
      .send({ seed: 42, regenerate: true });
    expect(second.status).toBe(201);
    expect(second.body.matches.map((m) => [m.team_a_id, m.team_b_id])).toEqual(
      first.body.matches.map((m) => [m.team_a_id, m.team_b_id]),
    );
  });

  it('validates auth, roles, tournament existence, team count, and format', async () => {
    const admin = await makeUser();
    const player = await makeUser('player');
    const { tournament } = await fixtureTournament(admin);
    const url = `/api/v1/tournaments/${tournament.id}/fixtures/generate`;
    expect((await request(app()).post(url).send({})).status).toBe(401);
    expect(
      (await request(app()).post(url).set(auth(player)).send({})).status,
    ).toBe(403);
    const missing = await request(app())
      .post('/api/v1/tournaments/999999/fixtures/generate')
      .set(auth(admin))
      .send({});
    expect(missing.body.error.code).toBe('TOURNAMENT_NOT_FOUND');
    const few = await fixtureTournament(admin, 1);
    const tooFew = await request(app())
      .post(`/api/v1/tournaments/${few.tournament.id}/fixtures/generate`)
      .set(auth(admin))
      .send({});
    expect(tooFew.body.error.code).toBe('NOT_ENOUGH_TEAMS');
    const badFormat = await request(app())
      .post(url)
      .set(auth(admin))
      .send({ format: 'invalid' });
    expect(badFormat.status).toBe(400);
  });

  it('blocks regeneration in progress and ignores completed bye rows', async () => {
    const admin = await makeUser();
    const { tournament, teams } = await fixtureTournament(admin, 3);
    const url = `/api/v1/tournaments/${tournament.id}/fixtures/generate`;
    await request(app()).post(url).set(auth(admin)).send({ seed: 4 });
    await Match.update(
      { status: 'live' },
      { where: { tournament_id: tournament.id, is_bye: false }, limit: 1 },
    );
    const blocked = await request(app())
      .post(url)
      .set(auth(admin))
      .send({ regenerate: true });
    expect(blocked.body.error.code).toBe('FIXTURES_IN_PROGRESS');
    await Match.update(
      { status: 'scheduled', score_a: 2 },
      { where: { tournament_id: tournament.id } },
    );
    const scored = await request(app())
      .post(url)
      .set(auth(admin))
      .send({ regenerate: true });
    expect(scored.body.error.code).toBe('FIXTURES_IN_PROGRESS');
    await Match.update(
      { score_a: null, score_b: null },
      { where: { tournament_id: tournament.id } },
    );
    await Match.create({
      tournament_id: tournament.id,
      stage: 'knockout',
      round: 1,
      match_no: 99,
      team_a_id: teams[0].id,
      status: 'completed',
      is_bye: true,
    });
    const allowed = await request(app())
      .post(url)
      .set(auth(admin))
      .send({ regenerate: true });
    expect(allowed.status).toBe(201);
  });

  it('lists ordered fixtures with names and schedule details', async () => {
    const admin = await makeUser();
    const { tournament, teams } = await fixtureTournament(admin);
    const venue = await makeVenue();
    await Match.bulkCreate([
      {
        tournament_id: tournament.id,
        stage: 'knockout',
        round: 2,
        match_no: 3,
        team_a_id: teams[0].id,
        team_b_id: teams[1].id,
        venue_id: venue.id,
        scheduled_at: '2027-01-10 10:00:00',
      },
      {
        tournament_id: tournament.id,
        stage: 'group',
        round: 1,
        match_no: 2,
        team_a_id: teams[1].id,
        team_b_id: teams[2].id,
      },
      {
        tournament_id: tournament.id,
        stage: 'group',
        round: 1,
        match_no: 1,
        team_a_id: teams[0].id,
        team_b_id: teams[3].id,
      },
    ]);
    const result = await request(app())
      .get(`/api/v1/tournaments/${tournament.id}/fixtures`)
      .set(auth(admin));
    expect(result.status).toBe(200);
    expect(result.body.matches.map((m) => m.match_no)).toEqual([1, 2, 3]);
    expect(result.body.matches[2].teamA.name).toBe(teams[0].name);
    expect(result.body.matches[2].venue.name).toBe(venue.name);
    expect(result.body.matches[2].scheduled_at).toBeTruthy();
  });
});
