import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SportPreferences } from './SportPreferences.jsx';
import { getMySports, listSports } from '../api.js';

vi.mock('../api.js', () => ({
  getMySports: vi.fn(),
  listSports: vi.fn(),
  saveMySports: vi.fn(),
}));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) =>
    error.response?.data?.error ?? { message: 'Network unavailable' },
}));

let root;
let container;

async function settle() {
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('sport preference load states', () => {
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

  it('shows a load error and retry instead of an empty list', async () => {
    listSports
      .mockRejectedValueOnce({
        response: {
          status: 500,
          data: { error: { message: 'Sports unavailable' } },
        },
      })
      .mockResolvedValueOnce([]);
    getMySports.mockResolvedValue([]);
    await act(async () => root.render(<SportPreferences />));
    await settle();

    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Sports unavailable',
    );
    expect(container.textContent).not.toContain(
      'No active sports are available.',
    );
    await act(async () =>
      container
        .querySelector('button')
        .dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    await settle();
    expect(container.textContent).toContain('No active sports are available.');
  });
});
