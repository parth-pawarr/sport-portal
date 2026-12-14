import { http } from '../../lib/http.js';

export async function listSports(includeInactive = false) {
  return (
    await http.get('/sports', {
      params: includeInactive ? { include_inactive: true } : undefined,
    })
  ).data.sports;
}

export async function createSport(values) {
  return (await http.post('/sports', values)).data.sport;
}

export async function updateSport(id, values) {
  return (await http.patch(`/sports/${id}`, values)).data.sport;
}

export async function setSportActive(id, active) {
  return (await http.patch(`/sports/${id}/active`, { active })).data.sport;
}

export async function getMySports() {
  return (await http.get('/players/me/sports')).data.sports;
}

export async function saveMySports(sportIds) {
  return (await http.put('/players/me/sports', { sport_ids: sportIds })).data
    .sports;
}
