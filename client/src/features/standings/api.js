import { http } from '../../lib/http.js';

export async function getTournamentStandings(tournamentId) {
  return (await http.get(`/tournaments/${tournamentId}/standings`)).data
    .standings;
}

export async function getPublicStandings(tournamentId) {
  return (await http.get(`/public/tournaments/${tournamentId}/standings`)).data
    .standings;
}

export async function recalculateStandings(tournamentId) {
  return (
    await http.post(`/tournaments/${tournamentId}/standings/recalculate`, {})
  ).data.standings;
}
