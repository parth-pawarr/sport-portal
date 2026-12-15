import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TeamDetailPage } from './TeamDetailPage.jsx';
import { getTeam } from '../api.js';

const auth = vi.hoisted(() => ({
  user: { id: 9, name: 'Viewer User', role: 'viewer' },
}));
vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../api.js', () => ({
  addTeamMember: vi.fn(),
  getTeam: vi.fn(),
  removeTeamMember: vi.fn(),
  setTeamCaptain: vi.fn(),
}));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) =>
    error.response?.data?.error ?? { message: 'Unavailable' },
}));

let root;
let container;

describe('TeamDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('shows role-filtered team members as read-only for a Viewer', async () => {
    getTeam.mockResolvedValue({
      id: 4,
      name: 'Falcons',
      sport: { name: 'Football' },
      captain_player_id: null,
      members: [{ id: 12, name: 'Ria Player', department: 'Computing' }],
    });
    await act(async () =>
      root.render(
        <MemoryRouter initialEntries={['/teams/4']}>
          <Routes>
            <Route path="/teams/:id" element={<TeamDetailPage />} />
          </Routes>
        </MemoryRouter>,
      ),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(container.textContent).toContain('Falcons');
    expect(container.textContent).toContain('Ria Player · Computing');
    expect(container.textContent).toContain('Captain: Not assigned');
    expect(container.textContent).not.toContain('Add a member');
    expect(container.textContent).not.toContain('Remove');
  });
});
