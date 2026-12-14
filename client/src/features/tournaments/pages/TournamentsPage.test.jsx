import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { TournamentsPage } from './TournamentsPage.jsx';
import { listTournaments } from '../api.js';
import { listSports } from '../../sports/api.js';

const auth = vi.hoisted(() => ({
  user: { id: 4, name: 'Reader', role: 'player' },
}));
vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../api.js', () => ({
  listTournaments: vi.fn(),
  deleteTournament: vi.fn(),
}));
vi.mock('../../sports/api.js', () => ({ listSports: vi.fn() }));
vi.mock('../../../lib/http.js', () => ({
  getApiError: () => ({ message: 'Network unavailable' }),
}));

let root;
let container;
async function settle() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('TournamentsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    listSports.mockResolvedValue([]);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('renders published tournaments and distinguishes a failed load from empty', async () => {
    listTournaments
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ items: [], total: 0, page: 1, limit: 10 });
    await act(async () =>
      root.render(
        <MemoryRouter>
          <TournamentsPage />
        </MemoryRouter>,
      ),
    );
    await settle();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Network unavailable',
    );
    expect(container.textContent).not.toContain('No tournaments found.');
    const retry = [...container.querySelectorAll('button')].find(
      (button) => button.textContent === 'Retry',
    );
    await act(async () =>
      retry.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    await settle();
    expect(container.textContent).toContain('No tournaments found.');
  });
});
