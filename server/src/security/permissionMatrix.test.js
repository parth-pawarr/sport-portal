import request from 'supertest';
import jwt from 'jsonwebtoken';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.JWT_SECRET = 'phase-one-test-secret-at-least-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';
const { createApp } = require('../app');
const { sequelize, User, Player, Sport, Team, TeamMember, Venue, Tournament, TournamentTeam, TournamentVenue, PlayerSport } = require('../db/models');
const { makePermissionRoutes } = require('./permissionMatrix.routes');
const app = createApp();
const prefixMap = ['/api/v1/auth', '/api/v1/players', '/api/v1/sports', '/api/v1/teams', '/api/v1/venues', '/api/v1/tournaments'];
const fixture = { users: [], players: [], teams: [], venues: [], tournaments: [] };
const tokenFor = (id, expiresIn = '1h') => jwt.sign({ sub: String(id) }, process.env.JWT_SECRET, { expiresIn, issuer: 'sports-portal', audience: 'sports-portal' });
const addUser = async (role) => {
  const user = await User.create({ name: `Matrix ${role}`, email: `matrix-${role}-${Date.now()}-${Math.random()}@example.test`, password_hash: 'test-only-hash', role, status: 'active' });
  fixture.users.push(user.id); return user;
};

beforeAll(async () => {
  await sequelize.authenticate();
  const sport = await Sport.findOne({ where: { scoring_type: 'football' } });
  if (!sport) throw new Error('Seed sports before running permission matrix');
  const [adminUser, coordinator, playerUser, otherPlayerUser, removableUser, viewerUser] = await Promise.all(['admin', 'coordinator', 'player', 'player', 'player', 'viewer'].map(addUser));
  const playerRows = await Promise.all([playerUser, otherPlayerUser, removableUser].map((user, index) => Player.create({ user_id: user.id, enrollment_no: `MATRIX-${user.id}`, department: 'Test Department', year: index + 1, phone: `987654321${index}` })));
  fixture.players.push(...playerRows.map((row) => row.id));
  await PlayerSport.create({ player_id: playerRows[0].id, sport_id: sport.id });
  const team = await Team.create({ name: `Matrix Team ${Date.now()}`, sport_id: sport.id, captain_player_id: playerRows[0].id }); fixture.teams.push(team.id);
  const memberTeam = await Team.create({ name: `Matrix Member Team ${Date.now()}`, sport_id: sport.id, captain_player_id: playerRows[2].id }); fixture.teams.push(memberTeam.id);
  const deleteTeam = await Team.create({ name: `Matrix Delete Team ${Date.now()}`, sport_id: sport.id }); fixture.teams.push(deleteTeam.id);
  await TeamMember.bulkCreate([{ team_id: team.id, player_id: playerRows[0].id, sport_id: sport.id }, { team_id: memberTeam.id, player_id: playerRows[2].id, sport_id: sport.id }]);
  const venue = await Venue.create({ name: `Matrix Venue ${Date.now()}`, type: 'ground', location: 'Test' }); fixture.venues.push(venue.id);
  const deleteVenue = await Venue.create({ name: `Matrix Delete Venue ${Date.now()}`, type: 'court' }); fixture.venues.push(deleteVenue.id);
  const rules = { points: { win: 3, draw: 1, loss: 0 }, tie_break_order: ['goal_difference'], walkover_grace_minutes: 15, group_size: 4, teams_advancing_per_group: 2, match_duration_minutes: 60, cricket_overs_per_innings: null, volleyball_sets_to_win: null, volleyball_points_per_set: null, volleyball_deciding_set_points: null, kabaddi_match_length_minutes: null, knockout_tie_decider: { type: 'penalty_shootout', kicks_each: 5, sudden_death: true, extra_time_optional: true } };
  const makeTournament = async (status, name) => {
    const row = await Tournament.create({ name: `${name} ${Date.now()} ${Math.random()}`, sport_id: sport.id, format: 'round_robin', start_date: '2027-07-01', end_date: '2027-07-02', rules, status, created_by: adminUser.id }); fixture.tournaments.push(row.id); return row;
  };
  const visible = await makeTournament('published', 'Matrix Visible');
  const draft = await makeTournament('draft', 'Matrix Draft');
  const deleteTournament = await makeTournament('draft', 'Matrix Delete');
  await TournamentTeam.create({ tournament_id: visible.id, team_id: team.id, sport_id: sport.id });
  await TournamentVenue.create({ tournament_id: visible.id, venue_id: venue.id });
  const ids = { sportId: sport.id, playerId: playerRows[0].id, unassignedPlayerId: playerRows[1].id, removablePlayerId: playerRows[2].id, teamId: team.id, memberTeamId: memberTeam.id, deleteTeamId: deleteTeam.id, venueId: venue.id, deleteVenueId: deleteVenue.id, visibleTournamentId: visible.id, draftTournamentId: draft.id, deleteTournamentId: deleteTournament.id, addTournamentIds: {}, addTeamIds: {}, removeTournamentIds: {}, removeTeamIds: {}, publishTournamentIds: {} };
  for (const role of ['admin', 'coordinator']) {
    const targetTeam = await Team.create({ name: `Matrix ${role} add team ${Date.now()}`, sport_id: sport.id }); fixture.teams.push(targetTeam.id);
    const addTournament = await makeTournament('draft', `Matrix ${role} add`);
    const removeTeam = await Team.create({ name: `Matrix ${role} remove team ${Date.now()}`, sport_id: sport.id }); fixture.teams.push(removeTeam.id);
    const removeTournament = await makeTournament('draft', `Matrix ${role} remove`);
    await TournamentTeam.create({ tournament_id: removeTournament.id, team_id: removeTeam.id, sport_id: sport.id });
    const publishTournament = await makeTournament('draft', `Matrix ${role} publish`);
    const secondTeam = await Team.create({ name: `Matrix ${role} second ${Date.now()}`, sport_id: sport.id }); fixture.teams.push(secondTeam.id);
    await TournamentTeam.bulkCreate([{ tournament_id: publishTournament.id, team_id: team.id, sport_id: sport.id }, { tournament_id: publishTournament.id, team_id: secondTeam.id, sport_id: sport.id }]);
    await TournamentVenue.create({ tournament_id: publishTournament.id, venue_id: venue.id });
    ids.addTournamentIds[role] = addTournament.id; ids.addTeamIds[role] = targetTeam.id;
    ids.removeTournamentIds[role] = removeTournament.id; ids.removeTeamIds[role] = removeTeam.id; ids.publishTournamentIds[role] = publishTournament.id;
  }
  globalThis.matrixRoutes = makePermissionRoutes(ids);
  globalThis.matrixTokens = { admin: tokenFor(adminUser.id), coordinator: tokenFor(coordinator.id), player: tokenFor(playerUser.id), viewer: tokenFor(viewerUser.id), invalid: 'not-a-signed-token', expired: tokenFor(adminUser.id, -1) };
});

afterAll(async () => {
  const created = fixture.users.length ? await Tournament.findAll({ where: { created_by: fixture.users }, attributes: ['id'] }) : [];
  const tournamentIds = [...fixture.tournaments, ...created.map((row) => row.id)];
  if (tournamentIds.length) { await TournamentTeam.destroy({ where: { tournament_id: tournamentIds } }); await TournamentVenue.destroy({ where: { tournament_id: tournamentIds } }); await Tournament.destroy({ where: { id: tournamentIds } }); }
  if (fixture.teams.length) { await TeamMember.destroy({ where: { team_id: fixture.teams } }); await Team.destroy({ where: { id: fixture.teams } }); }
  if (fixture.venues.length) await Venue.destroy({ where: { id: fixture.venues } });
  if (fixture.players.length) { await PlayerSport.destroy({ where: { player_id: fixture.players } }); await Player.destroy({ where: { id: fixture.players } }); }
  if (fixture.users.length) await User.destroy({ where: { id: fixture.users } });
  await sequelize.close();
});

function callRoute(route, role, token) {
  const routePath = typeof route.path === 'function' ? route.path(role) : route.path;
  let call = request(app)[route.method.toLowerCase()](routePath);
  if (token) call = call.set('Authorization', `Bearer ${token}`);
  if (route.body) call = call.send(typeof route.body === 'function' ? route.body(role) : route.body);
  return call;
}

describe('protected route permission matrix', () => {
  it('keeps the table complete against every registered protected route', () => {
    const actual = new Set();
    for (const prefix of prefixMap) {
      const mount = app._router.stack.find((layer) => layer.name === 'router' && layer.regexp.test(prefix));
      if (!mount) throw new Error(`Missing protected mount ${prefix}`);
      for (const layer of mount.handle.stack.filter((item) => item.route)) {
        if (prefix === '/api/v1/auth' && layer.route.path !== '/me') continue;
        const routePath = layer.route.path === '/' ? '' : layer.route.path;
        for (const method of Object.keys(layer.route.methods)) actual.add(`${method.toUpperCase()} ${prefix}${routePath}`);
      }
    }
    const expected = new Set(globalThis.matrixRoutes.map((route) => `${route.method} ${(typeof route.path === 'string' ? route.path.split('?')[0] : route.path('admin')).replace(/\/\d+(?=\/|$)/g, '/:id')}`));
    const normalizedActual = [...actual].map((value) => value.replace(/:[A-Za-z]+/g, ':id'));
    expect(normalizedActual.sort()).toEqual([...expected].sort());
  });

  it.each(Array.from({ length: 37 }, (_, index) => index))('checks authentication and roles for protected route %i', async (index) => {
    const route = globalThis.matrixRoutes[index];
    for (const token of [null, globalThis.matrixTokens.invalid, globalThis.matrixTokens.expired]) {
      expect((await callRoute(route, 'admin', token)).status, `${route.method} ${route.path} without valid token`).toBe(401);
    }
    for (const role of ['player', 'coordinator', 'admin', 'viewer']) {
      const response = await callRoute(route, role, globalThis.matrixTokens[role]);
      if (!route.allowed.includes(role)) expect(response.status, `${role}: ${route.method} ${route.path}`).toBe(403);
      else expect([200, 201, 204], `${role}: ${route.method} ${route.path}: ${response.text}`).toContain(response.status);
    }
  });
});
