import { http } from '../../lib/http.js';

export async function getMatch(id) {
  return (await http.get(`/matches/${id}`)).data.match;
}

export async function startMatch(id) {
  return (await http.post(`/matches/${id}/start`, {})).data.match;
}

export async function updateScore(id, score_detail, expected_version) {
  return (
    await http.patch(`/matches/${id}/score`, { score_detail, expected_version })
  ).data.match;
}

export async function changeMatchStatus(id, action, reason) {
  return (await http.post(`/matches/${id}/${action}`, { reason })).data.match;
}

export async function completeMatch(id, payload) {
  return (await http.post(`/matches/${id}/complete`, payload)).data.match;
}

export async function walkoverMatch(id, winner_team_id, reason) {
  return (
    await http.post(`/matches/${id}/walkover`, { winner_team_id, reason })
  ).data.match;
}

export async function correctMatch(id, payload) {
  return (await http.patch(`/matches/${id}/correct`, payload)).data.match;
}

export function matchErrorCode(error) {
  return error?.response?.data?.error?.code ?? error?.code ?? 'UNKNOWN';
}

export function matchErrorMessage(error) {
  if (error?.isClientValidation) return error.message;
  const messages = {
    VERSION_CONFLICT:
      'Someone else updated this match. Reloaded the latest score.',
    INVALID_SCORE:
      error?.response?.data?.error?.message ??
      'The score is invalid for this sport.',
    INVALID_RESULT:
      error?.response?.data?.error?.message ??
      'The result is invalid for this match.',
    BRACKET_CONFLICT: 'Next bracket slot is already occupied.',
    BRACKET_LOCKED: 'Cannot change winner after the next match has started.',
    INVALID_BRACKET: 'Next bracket match configuration is invalid.',
    INVALID_TRANSITION:
      'This action is unavailable in the current match status.',
    MATCH_IS_BYE: 'A BYE match cannot be started.',
    MATCH_TEAMS_UNKNOWN: 'Both teams must be known before starting.',
    MATCH_NOT_FOUND: 'Match not found.',
    NETWORK_ERROR: 'Unable to reach the server. Try again.',
  };
  return (
    messages[matchErrorCode(error)] ??
    error?.response?.data?.error?.message ??
    'Unable to update this match.'
  );
}
