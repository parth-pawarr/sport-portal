import { http } from '../../lib/http.js';

export async function getMyProfile() {
  return (await http.get('/players/me')).data.player;
}

export function isMyProfileMissing(error) {
  return (
    error.response?.status === 404 &&
    error.response?.data?.error?.code === 'PLAYER_PROFILE_NOT_FOUND'
  );
}

export async function saveMyProfile(values) {
  return (await http.put('/players/me', values)).data.player;
}

export async function getPlayers(params) {
  return (await http.get('/players', { params })).data;
}

export async function getPlayer(id) {
  return (await http.get(`/players/${id}`)).data.player;
}

export async function updatePlayer(id, values) {
  return (await http.patch(`/players/${id}`, values)).data.player;
}

export async function setPlayerStatus(id, status) {
  return (await http.patch(`/players/${id}/status`, { status })).data.player;
}
