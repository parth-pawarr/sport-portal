import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlayerProfilePage } from './PlayerProfilePage.jsx';
import { getMyProfile } from '../api.js';

vi.mock('../api.js', () => ({
  getMyProfile: vi.fn(),
  isMyProfileMissing: (error) =>
    error.response?.status === 404 &&
    error.response?.data?.error?.code === 'PLAYER_PROFILE_NOT_FOUND',
  saveMyProfile: vi.fn(),
}));
vi.mock('../../../lib/http.js', () => ({
  getApiError: (error) =>
    error.response?.data?.error ?? { message: 'Network unavailable' },
}));
vi.mock('../../auth/components/RoleNavigation.jsx', () => ({
  RoleNavigation: () => null,
}));
vi.mock('../components/PlayerForm.jsx', () => ({
  PlayerForm: ({ submitLabel }) => <form aria-label={submitLabel} />,
}));

let root;
let container;

async function renderPage() {
  await act(async () => root.render(<PlayerProfilePage />));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
}

describe('player profile page load states', () => {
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

  it('shows the create form only for the profile-not-found response', async () => {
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
    await renderPage();

    expect(
      container.querySelector('form[aria-label="Create profile"]'),
    ).toBeTruthy();
    expect(container.textContent).toContain(
      'Complete your profile to get started.',
    );
  });

  it('shows retry without the create form for other failures', async () => {
    const failure = {
      response: {
        status: 500,
        data: { error: { message: 'Server unavailable' } },
      },
    };
    getMyProfile.mockRejectedValueOnce(failure).mockRejectedValueOnce(failure);
    await renderPage();

    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Server unavailable',
    );
    expect(container.querySelector('form')).toBeNull();
    const retry = container.querySelector('button');
    await act(async () =>
      retry.dispatchEvent(new MouseEvent('click', { bubbles: true })),
    );
    await act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
    expect(getMyProfile).toHaveBeenCalledTimes(2);
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Server unavailable',
    );
    expect(container.querySelector('form')).toBeNull();
  });
});
