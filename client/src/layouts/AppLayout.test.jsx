import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './AppLayout.jsx';

const auth = vi.hoisted(() => ({
  user: { id: 1, name: 'Ada Player', role: 'player' },
  logout: vi.fn(),
}));
vi.mock('../features/auth/AuthContext.jsx', () => ({ useAuth: () => auth }));
afterEach(() => cleanup());

function showLayout(path = '/dashboard/player') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="*"
          element={
            <AppLayout>
              <p>Page body</p>
            </AppLayout>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AppLayout navigation', () => {
  beforeEach(() => {
    auth.logout.mockClear();
  });

  it.each([
    [
      'admin',
      ['Dashboard', 'Tournaments', 'Teams', 'Players', 'Sports', 'Venues'],
      ['Matches', 'Announcements'],
    ],
    [
      'coordinator',
      ['Dashboard', 'Tournaments', 'Teams', 'Players', 'Venues'],
      ['Sports', 'Matches', 'Announcements'],
    ],
    [
      'player',
      ['Dashboard', 'Tournaments', 'Teams', 'My profile'],
      ['Players', 'Sports', 'Matches'],
    ],
  ])('shows only the allowed items for %s', (role, visible, hidden) => {
    auth.user = { id: 1, name: 'Ada Player', role };
    showLayout(`/dashboard/${role}`);
    const nav = screen.getByRole('navigation', {
      name: 'Application navigation',
    });
    visible.forEach((label) => expect(nav.textContent).toContain(label));
    hidden.forEach((label) => expect(nav.textContent).not.toContain(label));
  });

  it('opens the mobile drawer and closes it with Escape', () => {
    auth.user = { id: 1, name: 'Ada Player', role: 'player' };
    showLayout();
    fireEvent.click(
      screen.getByRole('button', { name: 'Open navigation menu' }),
    );
    expect(
      document.querySelector('[role="dialog"][aria-label="Application menu"]'),
    ).not.toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      document.querySelector('[role="dialog"][aria-label="Application menu"]'),
    ).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Open navigation menu' }),
    );
  });
});
