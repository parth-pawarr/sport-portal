import { http } from '../../lib/http.js';

export async function listFixtures(tournamentId) {
  return (await http.get(`/tournaments/${tournamentId}/fixtures`)).data.matches;
}

export async function generateFixtures(tournamentId, options = {}) {
  return (
    await http.post(`/tournaments/${tournamentId}/fixtures/generate`, options)
  ).data.matches;
}

export async function listPublicFixtures(tournamentId) {
  return (await http.get(`/public/tournaments/${tournamentId}/fixtures`)).data
    .matches;
}

export function fixtureErrorMessage(error) {
  const code = error?.response?.data?.error?.code ?? error?.code;
  const messages = {
    NOT_ENOUGH_TEAMS: 'Add enough teams before generating fixtures.',
    INVALID_FORMAT: 'This fixture format is not supported.',
    INVALID_GROUPS: 'The teams cannot be split into valid groups.',
    FIXTURES_EXIST:
      'Fixtures already exist. Choose Regenerate to replace them.',
    FIXTURES_IN_PROGRESS:
      'Fixtures cannot be regenerated after a match has started or has a score.',
    TOURNAMENT_NOT_FOUND: 'Tournament not found.',
    PUBLIC_RESOURCE_NOT_FOUND:
      'Fixtures are not available for this tournament.',
    NETWORK_ERROR: 'Unable to reach the server. Please try again.',
  };
  return (
    messages[code] ?? 'Unable to load or update fixtures. Please try again.'
  );
}
