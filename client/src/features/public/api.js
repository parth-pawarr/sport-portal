import { http } from '../../lib/http.js';

export async function listPublicTournaments(params = {}) {
  return (await http.get('/public/tournaments', { params })).data;
}
export async function getPublicTournament(id) {
  return (await http.get(`/public/tournaments/${id}`)).data.tournament;
}
export async function getPublicTeam(id) {
  return (await http.get(`/public/teams/${id}`)).data.team;
}
export async function listPublicVenues() {
  return (await http.get('/public/venues')).data.items;
}
