import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VenuesPage } from './VenuesPage.jsx';
import { deleteVenue, listVenues } from '../api.js';

const auth = vi.hoisted(() => ({ user: { role: 'admin' } }));
vi.mock('../../auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../api.js', () => ({
  createVenue: vi.fn(),
  deleteVenue: vi.fn(),
  listVenues: vi.fn(),
  updateVenue: vi.fn(),
}));
vi.mock('../components/VenueForm.jsx', () => ({
  VenueForm: ({ venue }) => (
    <form aria-label={venue ? 'Edit venue' : 'Add venue'} />
  ),
}));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) =>
    error.response?.data?.error ?? { message: 'Network unavailable' },
}));

let root;
let container;

async function renderPage() {
  await act(async () => root.render(<VenuesPage />));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('venues page states and permissions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { role: 'admin' };
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it('shows a retryable error instead of an empty list on load failure', async () => {
    listVenues
      .mockRejectedValueOnce({
        response: {
          status: 503,
          data: { error: { message: 'Venue service unavailable' } },
        },
      })
      .mockResolvedValueOnce({ items: [], total: 0, page: 1, limit: 10 });
    await renderPage();

    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Venue service unavailable',
    );
    expect(container.textContent).not.toContain('No venues found.');
    const retry = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Retry',
    );
    await act(async () =>
      retry.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(container.textContent).toContain('No venues found.');
  });

  it('shows players a read-only venue list', async () => {
    auth.user = { role: 'player' };
    listVenues.mockResolvedValueOnce({
      items: [],
      total: 0,
      page: 1,
      limit: 10,
    });
    await renderPage();

    expect(container.textContent).toContain('No venues found.');
    expect(container.querySelector('form')).toBeNull();
    expect(container.textContent).not.toContain('Delete');
    expect(container.textContent).not.toContain('Add venue');
  });

  it('requires confirmation before an Admin deletes a venue', async () => {
    listVenues.mockResolvedValue({
      items: [
        { id: 4, name: 'Main ground', type: 'ground', location: '', notes: '' },
      ],
      total: 1,
      page: 1,
      limit: 10,
    });
    deleteVenue.mockResolvedValueOnce(undefined);
    await renderPage();
    const deleteButton = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Delete',
    );
    await act(async () =>
      deleteButton.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    expect(container.querySelector('[role="alertdialog"]')).toBeTruthy();
    expect(deleteVenue).not.toHaveBeenCalled();
    const confirm = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent === 'Confirm delete',
    );
    await act(async () =>
      confirm.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(deleteVenue).toHaveBeenCalledWith(4);
  });
});
