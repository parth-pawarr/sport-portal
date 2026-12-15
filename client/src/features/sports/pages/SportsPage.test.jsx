import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SportsPage } from './SportsPage.jsx';
import { listSports } from '../api.js';

vi.mock('../api.js', () => ({
  createSport: vi.fn(),
  listSports: vi.fn(),
  setSportActive: vi.fn(),
  updateSport: vi.fn(),
}));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) =>
    error.response?.data?.error ?? { message: 'Network unavailable' },
}));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));

let root;
let container;

async function settle() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('admin sports list states', () => {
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

  it('shows retry on load failure and only shows empty after a successful retry', async () => {
    listSports
      .mockRejectedValueOnce({
        response: {
          status: 503,
          data: { error: { message: 'Catalog unavailable' } },
        },
      })
      .mockResolvedValueOnce([]);
    await act(async () => root.render(<SportsPage />));
    await settle();

    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Catalog unavailable',
    );
    expect(container.textContent).not.toContain('No sports found.');
    const retry = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Retry',
    );
    await act(async () =>
      retry.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    await settle();
    expect(container.textContent).toContain('No sports found.');
  });
});
