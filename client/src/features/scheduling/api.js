import { http } from '../../lib/http.js';

export async function previewSchedule(tournamentId, body) {
  return (
    await http.post(`/tournaments/${tournamentId}/schedule/preview`, body)
  ).data.schedule;
}

export async function applySchedule(tournamentId, body) {
  return (await http.post(`/tournaments/${tournamentId}/schedule/apply`, body))
    .data.schedule;
}

export async function updateMatchSchedule(matchId, body) {
  return (await http.patch(`/matches/${matchId}/schedule`, body)).data.match;
}

export async function clearSchedule(tournamentId) {
  return (await http.delete(`/tournaments/${tournamentId}/schedule`)).data
    .result;
}

export function scheduleErrorMessage(error) {
  const code = error?.response?.data?.error?.code ?? error?.code;
  const messages = {
    INVALID_VENUES: 'Choose active venues assigned to this tournament.',
    SCHEDULE_CONFLICT: 'A venue or team booking conflicts with this time.',
    DEPENDENCY_NOT_SCHEDULED: 'Schedule the feeder matches first.',
    MATCH_NOT_SCHEDULED: 'Only scheduled matches can be moved.',
    MATCH_NOT_FOUND: 'Match not found.',
    TOURNAMENT_NOT_FOUND: 'Tournament not found.',
    VALIDATION_ERROR: 'Check the schedule form values and try again.',
    NETWORK_ERROR: 'Unable to reach the server. Please try again.',
  };
  return messages[code] ?? 'Unable to update the schedule. Please try again.';
}
