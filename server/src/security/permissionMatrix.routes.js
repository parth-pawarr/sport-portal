const adminCoordinator = ['admin', 'coordinator'];
const admin = ['admin'];
const all = ['player', 'coordinator', 'admin'];
const allRoles = [...all, 'viewer'];
const profile = (playerId) => ({ enrollment_no: `EN-${playerId}`, department: 'Testing', year: 2, phone: '9876543210' });

function makePermissionRoutes(ids) {
  const routes = [
    ['GET', '/api/v1/auth/me', allRoles],
    ['GET', '/api/v1/players/me', ['player']],
    ['PUT', '/api/v1/players/me', ['player'], () => profile(ids.playerId)],
    ['GET', '/api/v1/players/me/teams', ['player']],
    ['GET', '/api/v1/players/me/sports', ['player']],
    ['PUT', '/api/v1/players/me/sports', ['player'], () => ({ sport_ids: [ids.sportId] })],
    ['GET', '/api/v1/players', adminCoordinator],
    ['GET', `/api/v1/players/${ids.playerId}`, all],
    ['PATCH', `/api/v1/players/${ids.playerId}/status`, admin, () => ({ status: 'active' })],
    ['PATCH', `/api/v1/players/${ids.playerId}`, admin, () => profile(ids.playerId)],
    ['GET', '/api/v1/sports', allRoles],
    ['POST', '/api/v1/sports', admin, () => ({ name: `Matrix ${Date.now()}`, scoring_type: 'football' })],
    ['PATCH', `/api/v1/sports/${ids.sportId}/active`, admin, () => ({ active: true })],
    ['PATCH', `/api/v1/sports/${ids.sportId}`, admin, () => ({ description: 'Updated by matrix' })],
    ['GET', '/api/v1/teams', allRoles],
    ['GET', `/api/v1/teams/${ids.teamId}`, allRoles],
    ['POST', '/api/v1/teams', admin, () => ({ name: `Matrix ${Date.now()}`, sport_id: ids.sportId })],
    ['PATCH', `/api/v1/teams/${ids.teamId}`, admin, () => ({ name: `Matrix Team ${Date.now()}` })],
    ['DELETE', `/api/v1/teams/${ids.deleteTeamId}`, admin],
    ['POST', `/api/v1/teams/${ids.memberTeamId}/members`, admin, () => ({ player_id: ids.unassignedPlayerId })],
    ['PATCH', `/api/v1/teams/${ids.memberTeamId}/captain`, admin, () => ({ player_id: ids.removablePlayerId })],
    ['DELETE', `/api/v1/teams/${ids.memberTeamId}/members/${ids.removablePlayerId}`, admin],
    ['GET', '/api/v1/venues', allRoles],
    ['GET', `/api/v1/venues/${ids.venueId}`, allRoles],
    ['POST', '/api/v1/venues', adminCoordinator, () => ({ name: `Matrix Ground ${Date.now()}`, type: 'ground' })],
    ['PATCH', `/api/v1/venues/${ids.venueId}`, adminCoordinator, () => ({ location: 'Matrix Campus' })],
    ['DELETE', `/api/v1/venues/${ids.deleteVenueId}`, admin],
    ['GET', `/api/v1/tournaments/rule-defaults?sportId=${ids.sportId}`, allRoles],
    ['GET', '/api/v1/tournaments', allRoles],
    ['GET', `/api/v1/tournaments/${ids.visibleTournamentId}`, allRoles],
    ['POST', '/api/v1/tournaments', adminCoordinator, () => ({ name: `Matrix Cup ${Date.now()}`, sport_id: ids.sportId, format: 'round_robin', start_date: '2027-07-01', end_date: '2027-07-02' })],
    ['PATCH', `/api/v1/tournaments/${ids.draftTournamentId}`, adminCoordinator, () => ({ name: `Matrix Draft ${Date.now()}` })],
    ['DELETE', `/api/v1/tournaments/${ids.deleteTournamentId}`, admin],
    ['POST', (role) => `/api/v1/tournaments/${ids.addTournamentIds[role]}/teams`, adminCoordinator, (role) => ({ team_id: ids.addTeamIds[role] })],
    ['DELETE', (role) => `/api/v1/tournaments/${ids.removeTournamentIds[role]}/teams/${ids.removeTeamIds[role]}`, adminCoordinator],
    ['PUT', `/api/v1/tournaments/${ids.draftTournamentId}/venues`, adminCoordinator, () => ({ venue_ids: [ids.venueId] })],
    ['POST', (role) => `/api/v1/tournaments/${ids.publishTournamentIds[role]}/publish`, adminCoordinator, () => ({})],
  ];
  return routes.map(([method, path, allowed, body]) => ({ method, path, allowed, body }));
}

module.exports = { makePermissionRoutes };
