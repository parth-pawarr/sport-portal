import { http } from '../../lib/http.js';

export async function getMyAnalytics() {
  return (await http.get('/analytics/me')).data;
}

export async function getPlayerAnalytics(playerId) {
  return (await http.get(`/analytics/players/${playerId}`)).data;
}

export async function getTournamentAnalytics(tournamentId) {
  return (await http.get(`/analytics/tournaments/${tournamentId}`)).data;
}

export async function recordMatchStats(matchId, player_id, stats) {
  return (
    await http.post(`/analytics/matches/${matchId}/stats`, { player_id, stats })
  ).data.stat;
}

export async function awardAchievement(player_id, tournament_id, title) {
  return (
    await http.post('/analytics/achievements', {
      player_id,
      tournament_id,
      title,
    })
  ).data.achievement;
}
