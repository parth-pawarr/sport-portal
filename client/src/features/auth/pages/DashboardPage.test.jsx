import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DashboardPage } from './DashboardPage.jsx';
import { getMyProfile } from '../../players/api.js';
import { getMySports } from '../../sports/api.js';

const testAuth = vi.hoisted(() => ({
  user: { id: 7, name: 'Ria Player', role: 'player' },
}));

vi.mock('../AuthContext.jsx', () => ({
  useAuth: () => ({ user: testAuth.user }),
}));
vi.mock('../components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../../players/api.js', () => ({
  getMyProfile: vi.fn(),
  isMyProfileMissing: (error) =>
    error.response?.status === 404 &&
    error.response?.data?.error?.code === 'PLAYER_PROFILE_NOT_FOUND',
}));
vi.mock('../../sports/api.js', () => ({ getMySports: vi.fn() }));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) =>
    error.response?.data?.error ?? { message: 'Network unavailable' },
}));

let root;
let container;

async function renderDashboard() {
  await act(async () =>
    root.render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    ),
  );
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('Player Home profile states', () => {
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

  it('shows the profile summary when one exists', async () => {
    getMyProfile.mockResolvedValueOnce({
      name: 'Ria Player',
      enrollment_no: 'EN-100',
      department: 'Computing',
      year: 2,
    });
    getMySports.mockResolvedValueOnce([{ id: 3, name: 'Cricket' }]);
    await renderDashboard();

    expect(
      container.querySelector('[aria-label="Profile summary"]')?.textContent,
    ).toContain('Ria Player · EN-100 · Computing · Year 2');
    expect(container.textContent).toContain('Sports: Cricket');
  });

  it('prompts the player to complete a missing profile', async () => {
    getMyProfile.mockRejectedValueOnce({
      response: {
        status: 404,
        data: {
          error: {
            code: 'PLAYER_PROFILE_NOT_FOUND',
            message: 'Complete your profile.',
          },
        },
      },
    });
    await renderDashboard();

    expect(container.textContent).toContain('Complete your player profile.');
    expect(
      container.querySelector('[aria-label="Profile summary"]'),
    ).toBeNull();
  });
});
