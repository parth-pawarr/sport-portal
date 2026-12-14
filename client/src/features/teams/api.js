import { http } from '../../lib/http.js';

export async function listTeams(params) {
  return (await http.get('/teams', { params })).data;
}

export async function getTeam(id) {
  return (await http.get(`/teams/${id}`)).data.team;
}

export async function createTeam(values) {
  return (await http.post('/teams', values)).data.team;
}

export async function updateTeam(id, values) {
  return (await http.patch(`/teams/${id}`, values)).data.team;
}

export async function deleteTeam(id) {
  await http.delete(`/teams/${id}`);
}

export async function addTeamMember(id, playerId) {
  return (await http.post(`/teams/${id}/members`, { player_id: playerId })).data
    .team;
}

export async function removeTeamMember(id, playerId) {
  await http.delete(`/teams/${id}/members/${playerId}`);
}

export async function setTeamCaptain(id, playerId) {
  return (await http.patch(`/teams/${id}/captain`, { player_id: playerId }))
    .data.team;
}

export async function getMyTeams() {
  return (await http.get('/players/me/teams')).data.teams;
}
