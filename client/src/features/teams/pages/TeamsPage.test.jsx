import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TeamsPage } from './TeamsPage.jsx';
import { listTeams } from '../api.js';
import { listSports } from '../../sports/api.js';

const auth = vi.hoisted(() => ({
  user: { id: 2, name: 'Viewer', role: 'viewer' },
}));
vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({ RoleNavigation: () => null }));
vi.mock('../api.js', () => ({ listTeams: vi.fn() }));
vi.mock('../../sports/api.js', () => ({ listSports: vi.fn() }));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) => error.response?.data?.error ?? { message: 'Network unavailable' },
}));

let root;
let container;
async function settle() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('TeamsPage', () => {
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

  it('shows retry on failure and empty only after a successful retry', async () => {
    listTeams.mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ items: [], total: 0, page: 1, limit: 10 });
    await act(async () => root.render(<TeamsPage />));
    await settle();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('Network unavailable');
    expect(container.textContent).not.toContain('No teams found.');
    const retry = [...container.querySelectorAll('button')].find((button) => button.textContent === 'Retry');
    await act(async () => retry.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    await settle();
    expect(container.textContent).toContain('No teams found.');
  });
});
