import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
process.env.DB_NAME ??= 'sports_portal';
process.env.DB_USER ??= 'sports_portal';
process.env.DB_PASSWORD ??= 'sports_portal';
process.env.DB_HOST ??= '127.0.0.1';
process.env.DB_PORT ??= '3306';
process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ??= 'true';
const { createApp } = require('../../app');
const {
  sequelize,
  Sport,
  Team,
  Tournament,
  TournamentTeam,
  TournamentVenue,
  Venue,
  Player,
  TeamMember,
  User,
  Match,
} = require('../../db/models');

let app;
let sport;
let user;
let team;
let venue;
let tournament;
let visibleTournament;
const fixtureTeamIds = new Set();
beforeEach(async () => {
  await sequelize.authenticate();
  app = createApp();
  sport = await Sport.create({
    name: `Public ${Date.now()}`,
    scoring_type: 'football',
    active: true,
  });
  user = await User.create({
    name: 'Member Public Name',
    email: `public-${Date.now()}@example.test`,
    password_hash: 'private-hash',
    role: 'player',
    status: 'active',
  });
  const player = await Player.create({
    user_id: user.id,
    enrollment_no: `EN-${user.id}`,
    department: 'Private Dept',
    year: 2,
    phone: '9876543210',
  });
  team = await Team.create({ name: 'Public Falcons', sport_id: sport.id });
  await TeamMember.create({
    team_id: team.id,
    player_id: player.id,
    sport_id: sport.id,
  });
  venue = await Venue.create({
    name: `Public Ground ${Date.now()}`,
    type: 'ground',
    location: 'Campus',
    notes: 'Private notes',
  });
  const rules = {
    points: { win: 3, draw: 1, loss: 0 },
    tie_break_order: ['goal_difference'],
  };
  tournament = await Tournament.create({
    name: 'Draft Secret Cup',
    sport_id: sport.id,
    format: 'round_robin',
    start_date: '2027-01-01',
    end_date: '2027-01-03',
    rules,
    status: 'draft',
    created_by: user.id,
  });
  visibleTournament = await Tournament.create({
    name: 'Published Cup',
    sport_id: sport.id,
    format: 'round_robin',
    start_date: '2027-02-01',
    end_date: '2027-02-03',
    rules,
    status: 'published',
    created_by: user.id,
  });
  await TournamentTeam.create({
    tournament_id: visibleTournament.id,
    team_id: team.id,
    sport_id: sport.id,
  });
  await TournamentVenue.create({
    tournament_id: visibleTournament.id,
    venue_id: venue.id,
  });
});
afterEach(async () => {
  if (visibleTournament)
    await Match.destroy({ where: { tournament_id: visibleTournament.id } });
  if (fixtureTeamIds.size)
    await Team.destroy({ where: { id: [...fixtureTeamIds] } });
  fixtureTeamIds.clear();
  if (visibleTournament)
    await TournamentTeam.destroy({
      where: { tournament_id: visibleTournament.id },
    });
  if (visibleTournament)
    await TournamentVenue.destroy({
      where: { tournament_id: visibleTournament.id },
    });
  if (tournament) await Tournament.destroy({ where: { id: tournament.id } });
  if (visibleTournament)
    await Tournament.destroy({ where: { id: visibleTournament.id } });
  if (team) await TeamMember.destroy({ where: { team_id: team.id } });
  if (team) await Team.destroy({ where: { id: team.id } });
  if (venue) await Venue.destroy({ where: { id: venue.id } });
  if (user) {
    await Player.destroy({ where: { user_id: user.id } });
    await User.destroy({ where: { id: user.id } });
  }
  if (sport) await Sport.destroy({ where: { id: sport.id } });
});
afterAll(() => sequelize.close());

describe('public viewer routes', () => {
  it('registers the public fixtures route for a published tournament', async () => {
    const response = await request(app).get(
      `/api/v1/public/tournaments/${visibleTournament.id}/fixtures`,
    );
    expect(response.status).toBe(200);
    expect(response.body.matches).toEqual([]);
  });

  it('returns whitelisted public fixtures only for published tournaments in authenticated order', async () => {
    const home = await Team.create({ name: 'Public Home', sport_id: sport.id });
    const away = await Team.create({ name: 'Public Away', sport_id: sport.id });
    fixtureTeamIds.add(home.id);
    fixtureTeamIds.add(away.id);
    await Match.bulkCreate([
      {
        tournament_id: visibleTournament.id,
        stage: 'knockout',
        round: 2,
        match_no: 3,
        team_a_id: home.id,
        team_b_id: away.id,
        venue_id: venue.id,
        scheduled_at: '2027-02-02 10:00:00',
        score_a: 4,
        score_b: 1,
        detail: { secret: true },
      },
      {
        tournament_id: visibleTournament.id,
        stage: 'group',
        round: 1,
        match_no: 2,
        team_a_id: away.id,
      },
      {
        tournament_id: visibleTournament.id,
        stage: 'group',
        round: 1,
        match_no: 1,
        team_a_id: home.id,
      },
    ]);
    const response = await request(app).get(
      `/api/v1/public/tournaments/${visibleTournament.id}/fixtures`,
    );
    const authenticated = await require('../fixtures/service').list(
      visibleTournament.id,
    );
    const expectedKeys = [
      'stage',
      'round_number',
      'group_name',
      'match_number',
      'home_team_name',
      'away_team_name',
      'home_source',
      'away_source',
      'status',
      'is_bye',
      'scheduled_at',
      'venue_name',
    ];
    expect(response.status).toBe(200);
    expect(response.body.matches[0].match_number).toBe(
      authenticated[0].match_no,
    );
    expect(response.body.matches.map((match) => match.match_number)).toEqual(
      authenticated.map((match) => match.match_no),
    );
    expect(Object.keys(response.body.matches[2]).sort()).toEqual(
      [...expectedKeys].sort(),
    );
    expect(response.body.matches[2]).toMatchObject({
      home_team_name: 'Public Home',
      away_team_name: 'Public Away',
      venue_name: venue.name,
    });
    expect(JSON.stringify(response.body)).not.toMatch(
      /score|detail|secret|created_by|tournament_id/i,
    );
    const draft = await request(app).get(
      `/api/v1/public/tournaments/${tournament.id}/fixtures`,
    );
    const unknown = await request(app).get(
      '/api/v1/public/tournaments/999999/fixtures',
    );
    expect(draft.status).toBe(404);
    expect(unknown.status).toBe(404);
    expect(draft.body).toEqual(unknown.body);
  });

  it('serves all public routes without a token and hides drafts and non-entered teams', async () => {
    const list = await request(app).get('/api/v1/public/tournaments');
    const detail = await request(app).get(
      `/api/v1/public/tournaments/${visibleTournament.id}`,
    );
    const teamResponse = await request(app).get(
      `/api/v1/public/teams/${team.id}`,
    );
    const venues = await request(app).get('/api/v1/public/venues');
    const draftList = await request(app).get(
      '/api/v1/public/tournaments?search=Draft%20Secret',
    );
    const draftDetail = await request(app).get(
      `/api/v1/public/tournaments/${tournament.id}`,
    );
    const orphan = await Team.create({
      name: 'Orphan Public Team',
      sport_id: sport.id,
    });
    const hiddenTeam = await request(app).get(
      `/api/v1/public/teams/${orphan.id}`,
    );
    await orphan.destroy();
    expect(list.status).toBe(200);
    expect(list.body.items.map((row) => row.name)).toContain('Published Cup');
    expect(detail.status).toBe(200);
    expect(teamResponse.status).toBe(200);
    expect(venues.status).toBe(200);
    expect(draftList.body.items).toEqual([]);
    expect(draftDetail.status).toBe(404);
    expect(hiddenTeam.status).toBe(404);
  });

  it('filters by sport, status and name and caps page size at 50', async () => {
    const response = await request(app).get(
      `/api/v1/public/tournaments?sport=${encodeURIComponent(sport.name)}&status=published&search=Published&limit=100`,
    );
    expect(response.status).toBe(200);
    expect(response.body.limit).toBe(50);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].sport).toBe(sport.name);
    const wrong = await request(app).get(
      '/api/v1/public/tournaments?sport=No%20Such%20Sport',
    );
    expect(wrong.body.items).toEqual([]);
  });

  it('serializes only public fields on every response', async () => {
    const bodies = await Promise.all([
      request(app).get('/api/v1/public/tournaments'),
      request(app).get(`/api/v1/public/tournaments/${visibleTournament.id}`),
      request(app).get(`/api/v1/public/teams/${team.id}`),
      request(app).get('/api/v1/public/venues'),
    ]);
    for (const response of bodies)
      expect(response.text).not.toMatch(
        /email|phone|enrollment|password|created_by|user_id/i,
      );
    expect(bodies[2].body.team.members).toEqual([
      { name: 'Member Public Name' },
    ]);
  });

  it('returns 400 for invalid route input and 429 after the public rate threshold', async () => {
    expect(
      (await request(app).get('/api/v1/public/tournaments?page=0')).status,
    ).toBe(400);
    let response;
    for (let i = 0; i < 61; i += 1)
      response = await request(app).get('/api/v1/public/venues');
    expect(response.status).toBe(429);
  });
});
