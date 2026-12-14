import { http } from '../../lib/http.js';

export async function listVenues(params) {
  return (await http.get('/venues', { params })).data;
}

export async function createVenue(values) {
  return (await http.post('/venues', values)).data.venue;
}

export async function updateVenue(id, values) {
  return (await http.patch(`/venues/${id}`, values)).data.venue;
}

export async function deleteVenue(id) {
  await http.delete(`/venues/${id}`);
}
