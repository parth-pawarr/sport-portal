import { http } from '../../lib/http.js';

export async function listAnnouncements(params = {}) {
  return (await http.get('/announcements', { params })).data.announcements;
}

export async function createAnnouncement(payload) {
  return (await http.post('/announcements', payload)).data;
}

export async function listMyNotifications() {
  return (await http.get('/announcements/notifications/me')).data.notifications;
}

export async function markNotificationRead(id) {
  return (await http.patch(`/announcements/notifications/${id}/read`, {})).data
    .notification;
}
