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
export async function listPublicLiveMatches() {
  return (await http.get('/public/matches/live')).data.items;
}
export async function getPublicMatch(id) {
  return (await http.get(`/public/matches/${id}`)).data.match;
}
