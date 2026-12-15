import { http } from '../../lib/http.js';

export async function listTournaments(params) {
  return (await http.get('/tournaments', { params })).data;
}
export async function getTournament(id) {
  return (await http.get(`/tournaments/${id}`)).data.tournament;
}
export async function getRuleDefaults(sportId) {
  return (await http.get('/tournaments/rule-defaults', { params: { sportId } }))
    .data;
}
export async function createTournament(values) {
  return (await http.post('/tournaments', values)).data.tournament;
}
export async function updateTournament(id, values) {
  return (await http.patch(`/tournaments/${id}`, values)).data.tournament;
}
export async function deleteTournament(id) {
  await http.delete(`/tournaments/${id}`);
}
export async function addTournamentTeam(id, teamId, seed) {
  return (
    await http.post(`/tournaments/${id}/teams`, { team_id: teamId, seed })
  ).data.tournament;
}
export async function removeTournamentTeam(id, teamId) {
  await http.delete(`/tournaments/${id}/teams/${teamId}`);
}
export async function replaceTournamentVenues(id, venueIds) {
  return (await http.put(`/tournaments/${id}/venues`, { venue_ids: venueIds }))
    .data.tournament;
}
export async function publishTournament(id) {
  return (await http.post(`/tournaments/${id}/publish`)).data.tournament;
}
