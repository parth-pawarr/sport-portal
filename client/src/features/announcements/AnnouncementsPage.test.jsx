import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AnnouncementsPage } from './AnnouncementsPage.jsx';
import * as api from './api.js';

let currentRole = 'admin';
vi.mock('../auth/AuthContext.jsx', () => ({
  useAuth: () => ({ user: { id: 1, role: currentRole } }),
}));
vi.mock('./api.js', () => ({
  listAnnouncements: vi.fn(),
  createAnnouncement: vi.fn(),
  listMyNotifications: vi.fn(),
  markNotificationRead: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  currentRole = 'admin';
});
afterEach(cleanup);

describe('AnnouncementsPage', () => {
  it('lets staff post an announcement and marks notifications read', async () => {
    const user = userEvent.setup();
    api.listAnnouncements.mockResolvedValue([
      { id: 1, title: 'Opening ceremony', body: 'Starts at 9 AM.' },
    ]);
    api.listMyNotifications.mockResolvedValue([
      { id: 10, message: 'Opening ceremony', read_at: null },
    ]);
    api.createAnnouncement.mockResolvedValue({ recipient_count: 1 });
    api.markNotificationRead.mockResolvedValue({
      id: 10,
      read_at: '2027-01-01T00:00:00.000Z',
    });

    render(<AnnouncementsPage />);
    expect(await screen.findByText('Starts at 9 AM.')).toBeTruthy();

    await user.type(screen.getByLabelText('Announcement title'), 'Rain delay');
    await user.type(
      screen.getByLabelText('Announcement message'),
      'Match delayed by 30 minutes.',
    );
    await user.click(screen.getByRole('button', { name: 'Post announcement' }));
    await waitFor(() =>
      expect(api.createAnnouncement).toHaveBeenCalledWith({
        title: 'Rain delay',
        body: 'Match delayed by 30 minutes.',
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Mark read' }));
    await waitFor(() =>
      expect(api.markNotificationRead).toHaveBeenCalledWith(10),
    );
  });

  it('hides posting form from players and shows empty/error states', async () => {
    currentRole = 'player';
    api.listAnnouncements.mockResolvedValueOnce([]);
    api.listMyNotifications.mockResolvedValueOnce([]);
    render(<AnnouncementsPage />);
    expect(await screen.findByText('No announcements yet')).toBeTruthy();
    expect(screen.queryByLabelText('Announcement title')).toBeNull();

    cleanup();
    api.listAnnouncements.mockRejectedValueOnce(new Error('Failed'));
    api.listMyNotifications.mockResolvedValueOnce([]);
    render(<AnnouncementsPage />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});
